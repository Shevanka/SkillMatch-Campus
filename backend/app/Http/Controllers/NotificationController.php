<?php

namespace App\Http\Controllers;

use App\Models\AppNotification;
use App\Models\Application;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;

/** Pusat notifikasi in-app (PRD 9 no. 12). */
class NotificationController extends Controller
{
    /** GET /me/notifications?unread=1&limit=20 */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $limit = min(100, max(1, (int) $request->query('limit', 50)));

        $query = $user->appNotifications()->orderByDesc('created_at')->orderByDesc('notification_id');
        if ($request->boolean('unread')) {
            $query->whereNull('read_at');
        }
        $items = $query->limit($limit)->get();

        return response()->json([
            'unread_count' => $user->appNotifications()->whereNull('read_at')->count(),
            'data' => $this->present($items, $user->user_id),
        ]);
    }

    /** PATCH /notifications/{notification}/read */
    public function markRead(Request $request, AppNotification $notification): JsonResponse
    {
        abort_unless($notification->user_id === $request->user()->user_id, 403, 'Notifikasi ini bukan milik Anda.');
        if ($notification->read_at === null) {
            $notification->update(['read_at' => now()]);
        }

        return response()->json($this->present(collect([$notification]), $request->user()->user_id)[0]);
    }

    /** POST /me/notifications/read-all */
    public function markAllRead(Request $request): JsonResponse
    {
        $count = $request->user()->appNotifications()->whereNull('read_at')->update(['read_at' => now()]);

        return response()->json(['marked' => $count, 'unread_count' => 0]);
    }

    /**
     * Tambahkan tautan tujuan: pelamar ke "Lamaran saya" atau workspace, creator ke dasbor pelamar.
     *
     * @param  Collection<int, AppNotification>  $items
     */
    private function present(Collection $items, int $viewerId): array
    {
        $applicationIds = $items->where('related_entity_type', 'application')->pluck('related_entity_id')->filter()->unique();
        $applications = Application::with('role:role_id,campaign_id')->whereIn('application_id', $applicationIds)->get()->keyBy('application_id');

        return $items->map(function (AppNotification $n) use ($applications, $viewerId) {
            $app = $n->related_entity_type === 'application' ? $applications->get($n->related_entity_id) : null;
            $campaignId = $app?->role?->campaign_id;

            $link = match (true) {
                $app === null => null,
                $n->type === 'application_received' => "/campaigns/{$campaignId}/applicants",
                $n->type === 'application_accepted' && $app->applicant_id === $viewerId => "/campaigns/{$campaignId}/team",
                default => '/me/applications',
            };

            return [
                'notification_id' => $n->notification_id,
                'type' => $n->type,
                'message' => $n->message,
                'link' => $link,
                'is_read' => $n->read_at !== null,
                'created_at' => $n->created_at->toIso8601String(),
            ];
        })->values()->all();
    }
}
