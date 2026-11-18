<?php

namespace App\Services;

use App\Enums\ApplicationStatus;
use App\Enums\CampaignStatus;
use App\Enums\CampaignType;
use App\Enums\CollaborationMode;
use App\Enums\ProficiencyLevel;
use App\Models\Campaign;
use App\Models\CampaignRole;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class CampaignService
{
    /** Transisi status manual oleh creator (Draft -> Open lewat publish). Kunci = status efektif. */
    public const MANUAL_TRANSITIONS = [
        'Open' => ['Closed'],
        'Closed' => ['Open', 'In Progress', 'Completed'],
        'In Progress' => ['Completed'],
    ];

    public function __construct(
        private SkillCatalog $catalog,
        private ProfileCompleteness $completeness,
    ) {}

    public function campaignRules(bool $partial): array
    {
        $req = $partial ? ['sometimes', 'required'] : ['required'];

        return [
            'title' => [...$req, 'string', 'max:150'],
            'type' => [...$req, Rule::enum(CampaignType::class)],
            'description' => [...$req, 'string', 'max:5000'],
            'expected_output' => ['sometimes', 'nullable', 'string', 'max:2000'],
            'registration_deadline' => [...$req, 'date'],
            'collaboration_start' => ['sometimes', 'nullable', 'date'],
            'collaboration_end' => ['sometimes', 'nullable', 'date', 'after_or_equal:collaboration_start'],
            'mode' => [...$req, Rule::enum(CollaborationMode::class)],
            'location' => ['sometimes', 'nullable', 'string', 'max:150'],
            'commitment_hours_per_week' => ['sometimes', 'nullable', 'numeric', 'gt:0', 'max:168'],
            'meeting_slots' => ['sometimes', 'array', 'max:21'],
            'meeting_slots.*.day_of_week' => ['required', 'integer', 'between:1,7'],
            'meeting_slots.*.start_time' => ['required', 'date_format:H:i'],
            'meeting_slots.*.end_time' => ['required', 'date_format:H:i', 'after:meeting_slots.*.start_time'],
        ];
    }

    public function roleRules(string $prefix = ''): array
    {
        return [
            "{$prefix}role_id" => ['sometimes', 'nullable', 'integer'],
            "{$prefix}role_name" => ['required', 'string', 'max:100'],
            "{$prefix}slots_needed" => ['required', 'integer', 'between:1,50'],
            "{$prefix}requirements" => ['nullable', 'string', 'max:2000'],
            "{$prefix}screening_question" => ['nullable', 'string', 'max:500'],
            "{$prefix}strict_required_skills" => ['sometimes', 'boolean'],
            "{$prefix}skills" => ['sometimes', 'array', 'max:15'],
            "{$prefix}skills.*.skill_id" => ['nullable', 'integer', 'exists:skills,skill_id'],
            "{$prefix}skills.*.skill_name" => ['nullable', 'string', 'min:2', 'max:80'],
            "{$prefix}skills.*.minimum_proficiency" => ['required', Rule::enum(ProficiencyLevel::class)],
            "{$prefix}skills.*.is_required" => ['required', 'boolean'],
        ];
    }

    /** Validasi payload campaign (+ roles bila ada). */
    public function validate(array $input, bool $partial): array
    {
        $rules = $this->campaignRules($partial) + $this->roleRules('roles.*.');
        $rules['roles'] = $partial ? ['sometimes', 'array', 'min:1', 'max:10'] : ['required', 'array', 'min:1', 'max:10'];

        $validator = Validator::make($input, $rules, [
            'roles.required' => 'Tambahkan minimal satu role.',
            'roles.min' => 'Tambahkan minimal satu role.',
        ]);
        $validator->after(function ($v) use ($input) {
            $this->checkMeetingSlotOverlap($v, $input['meeting_slots'] ?? []);
            $names = [];
            foreach ($input['roles'] ?? [] as $i => $role) {
                $name = mb_strtolower(trim((string) ($role['role_name'] ?? '')));
                if ($name !== '' && isset($names[$name])) {
                    $v->errors()->add("roles.$i.role_name", 'Nama role tidak boleh sama dalam satu campaign.');
                }
                $names[$name] = true;
                $this->checkRoleSkills($v, $role['skills'] ?? [], "roles.$i.skills");
            }
        });

        return $validator->validate();
    }

    public function validateRole(array $input): array
    {
        $validator = Validator::make($input, $this->roleRules());
        $validator->after(fn ($v) => $this->checkRoleSkills($v, $input['skills'] ?? [], 'skills'));

        return $validator->validate();
    }

    public function ensureCreatorProfileComplete(User $user): void
    {
        if (! $this->completeness->isMinimumComplete($user)) {
            throw ValidationException::withMessages([
                'profile' => 'Lengkapi profil minimum (nama, prodi, angkatan, minimal satu skill, dan satu slot availability) sebelum membuat campaign.',
            ]);
        }
    }

    public function create(User $creator, array $data): Campaign
    {
        return DB::transaction(function () use ($creator, $data) {
            $campaign = Campaign::create([
                ...$this->campaignAttributes($data),
                'creator_id' => $creator->user_id,
                'status' => CampaignStatus::Draft,
            ]);
            $this->syncMeetingSlots($campaign, $data['meeting_slots'] ?? []);
            foreach ($data['roles'] as $role) {
                $this->saveRole($campaign, $role);
            }

            return $campaign;
        });
    }

    public function update(Campaign $campaign, array $data): Campaign
    {
        if ($campaign->status === CampaignStatus::Completed) {
            throw ValidationException::withMessages(['status' => 'Campaign yang sudah selesai tidak dapat diubah.']);
        }

        return DB::transaction(function () use ($campaign, $data) {
            $campaign = Campaign::whereKey($campaign->campaign_id)->lockForUpdate()->firstOrFail();
            $campaign->update($this->campaignAttributes($data));

            if (array_key_exists('meeting_slots', $data)) {
                $this->syncMeetingSlots($campaign, $data['meeting_slots']);
            }
            if (array_key_exists('roles', $data)) {
                $this->syncRoles($campaign, $data['roles']);
            }

            return $campaign;
        });
    }

    public function addRole(Campaign $campaign, array $data): CampaignRole
    {
        if ($campaign->roles()->whereRaw('LOWER(role_name) = LOWER(?)', [trim($data['role_name'])])->exists()) {
            throw ValidationException::withMessages(['role_name' => 'Nama role tidak boleh sama dalam satu campaign.']);
        }

        return DB::transaction(fn () => $this->saveRole($campaign, $data));
    }

    /** Draft -> Open (PRD 18: campaign muncul di discovery setelah dipublikasikan). */
    public function publish(Campaign $campaign, User $creator): Campaign
    {
        if ($campaign->status !== CampaignStatus::Draft) {
            throw ValidationException::withMessages(['status' => 'Hanya campaign berstatus Draft yang dapat dipublikasikan.']);
        }
        $this->ensureCreatorProfileComplete($creator);
        if (! $campaign->roles()->exists()) {
            throw ValidationException::withMessages(['roles' => 'Tambahkan minimal satu role sebelum publikasi.']);
        }
        if ($campaign->isDeadlinePassed()) {
            throw ValidationException::withMessages(['registration_deadline' => 'Deadline pendaftaran sudah lewat. Perbarui deadline sebelum publikasi.']);
        }

        $campaign->update(['status' => CampaignStatus::Open]);

        return $campaign;
    }

    public function changeStatus(Campaign $campaign, CampaignStatus $target): Campaign
    {
        $from = $campaign->effectiveStatus()->value;
        $allowed = self::MANUAL_TRANSITIONS[$from] ?? [];
        if (! in_array($target->value, $allowed, true)) {
            throw ValidationException::withMessages([
                'status' => "Status tidak dapat diubah dari {$from} ke {$target->value}.",
            ]);
        }
        if ($target === CampaignStatus::Open && $campaign->isDeadlinePassed()) {
            throw ValidationException::withMessages(['status' => 'Perpanjang deadline pendaftaran sebelum membuka kembali campaign.']);
        }

        $campaign->update(['status' => $target]);

        return $campaign;
    }

    private function campaignAttributes(array $data): array
    {
        return collect($data)->only([
            'title', 'type', 'description', 'expected_output', 'registration_deadline', 'collaboration_start',
            'collaboration_end', 'mode', 'location', 'commitment_hours_per_week',
        ])->all();
    }

    private function syncMeetingSlots(Campaign $campaign, array $slots): void
    {
        $campaign->meetingSlots()->delete();
        foreach ($slots as $slot) {
            $campaign->meetingSlots()->create(collect($slot)->only(['day_of_week', 'start_time', 'end_time'])->all());
        }
    }

    /** Sinkronisasi role: update yang ada, buat yang baru, hapus yang dihilangkan (bila belum ada pelamar). */
    private function syncRoles(Campaign $campaign, array $roles): void
    {
        $existing = $campaign->roles()->get()->keyBy('role_id');
        $keep = [];

        foreach ($roles as $i => $role) {
            $id = $role['role_id'] ?? null;
            if ($id !== null && ! $existing->has($id)) {
                throw ValidationException::withMessages(["roles.$i.role_id" => 'Role tidak ditemukan pada campaign ini.']);
            }
            if ($id !== null) {
                $keep[] = $id;
            }
        }

        foreach ($existing->except($keep) as $removed) {
            if ($removed->applications()->exists()) {
                throw ValidationException::withMessages([
                    'roles' => "Role \"{$removed->role_name}\" sudah memiliki pelamar sehingga tidak dapat dihapus.",
                ]);
            }
            $removed->delete();
        }

        foreach ($roles as $i => $role) {
            $model = isset($role['role_id']) ? $existing[$role['role_id']] : null;
            if ($model && $role['slots_needed'] < ($accepted = $model->acceptedCount())) {
                throw ValidationException::withMessages([
                    "roles.$i.slots_needed" => "Kuota tidak boleh kurang dari jumlah anggota yang sudah diterima ({$accepted}).",
                ]);
            }
            $this->saveRole($campaign, $role, $model);
        }
    }

    private function saveRole(Campaign $campaign, array $data, ?CampaignRole $role = null): CampaignRole
    {
        $attributes = [
            'role_name' => trim($data['role_name']),
            'slots_needed' => $data['slots_needed'],
            'requirements' => $data['requirements'] ?? null,
            'screening_question' => $data['screening_question'] ?? null,
            'strict_required_skills' => (bool) ($data['strict_required_skills'] ?? false),
        ];
        $role ? $role->update($attributes) : $role = $campaign->roles()->create($attributes);

        $pivot = [];
        foreach ($data['skills'] ?? [] as $skill) {
            $skillId = $skill['skill_id'] ?? $this->catalog->findOrCreate($skill['skill_name'])->skill_id;
            $pivot[$skillId] = [
                'minimum_proficiency' => $skill['minimum_proficiency'],
                'is_required' => (bool) $skill['is_required'],
            ];
        }
        $role->skills()->sync($pivot);

        return $role;
    }

    private function checkRoleSkills($validator, array $skills, string $key): void
    {
        $seen = [];
        foreach ($skills as $j => $skill) {
            if (empty($skill['skill_id']) && blank($skill['skill_name'] ?? null)) {
                $validator->errors()->add("$key.$j.skill_name", 'Pilih atau ketik nama skill.');

                continue;
            }
            $identity = ! empty($skill['skill_id']) ? 'id:'.$skill['skill_id'] : 'name:'.mb_strtolower(SkillCatalog::normalize($skill['skill_name']));
            if (isset($seen[$identity])) {
                $validator->errors()->add("$key.$j.skill_name", 'Skill yang sama tidak boleh ditambahkan dua kali pada satu role.');
            }
            $seen[$identity] = true;
        }
    }

    private function checkMeetingSlotOverlap($validator, array $slots): void
    {
        $byDay = collect($slots)->filter(fn ($s) => isset($s['day_of_week'], $s['start_time'], $s['end_time']))->groupBy('day_of_week');
        foreach ($byDay as $daySlots) {
            $sorted = $daySlots->sortBy('start_time')->values();
            for ($i = 1; $i < $sorted->count(); $i++) {
                if ($sorted[$i]['start_time'] < $sorted[$i - 1]['end_time']) {
                    $validator->errors()->add('meeting_slots', 'Jadwal pertemuan pada hari yang sama tidak boleh tumpang tindih.');

                    return;
                }
            }
        }
    }

    /** Jumlah lamaran aktif dan diterima per role, untuk resource. */
    public static function roleCounts(): array
    {
        return [
            'applications as accepted_count' => fn ($q) => $q->where('application_status', ApplicationStatus::Accepted->value),
            'applications as active_applications_count' => fn ($q) => $q->whereIn('application_status', [ApplicationStatus::Pending->value, ApplicationStatus::Reviewed->value]),
        ];
    }
}
