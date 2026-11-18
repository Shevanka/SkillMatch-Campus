<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    private function registerPayload(array $overrides = []): array
    {
        return array_merge([
            'full_name' => 'Budi Santoso',
            'email' => 'budi@student.pens.ac.id',
            'password' => 'rahasia123',
            'password_confirmation' => 'rahasia123',
        ], $overrides);
    }

    public function test_register_with_campus_email_returns_token_and_hashes_password(): void
    {
        $res = $this->postJson('/api/register', $this->registerPayload());

        $res->assertCreated()->assertJsonStructure(['token', 'user' => ['user_id', 'email', 'completeness']]);
        $user = User::where('email', 'budi@student.pens.ac.id')->firstOrFail();
        $this->assertNotSame('rahasia123', $user->password_hash);
        $this->assertTrue(Hash::check('rahasia123', $user->password_hash));
        $res->assertJsonMissingPath('user.password_hash');
    }

    public function test_any_indonesian_campus_domain_is_accepted(): void
    {
        foreach (['a@mail.ugm.ac.id', 'b@ui.ac.id', 'c@its.ac.id'] as $email) {
            $this->postJson('/api/register', $this->registerPayload(['email' => $email]))->assertCreated();
        }
    }

    public function test_non_campus_email_is_rejected(): void
    {
        foreach (['budi@gmail.com', 'budi@ac.id.evil.com', 'budi@fakeac.id'] as $email) {
            $this->postJson('/api/register', $this->registerPayload(['email' => $email]))
                ->assertUnprocessable()
                ->assertJsonValidationErrors('email');
        }
    }

    public function test_duplicate_email_is_rejected_case_insensitively(): void
    {
        $this->postJson('/api/register', $this->registerPayload())->assertCreated();
        $this->postJson('/api/register', $this->registerPayload(['email' => 'BUDI@student.pens.ac.id']))
            ->assertUnprocessable()->assertJsonValidationErrors('email');
    }

    public function test_login_and_me_and_logout(): void
    {
        User::factory()->create(['email' => 'ani@student.pens.ac.id', 'password_hash' => 'rahasia123']);

        $token = $this->postJson('/api/login', ['email' => 'ani@student.pens.ac.id', 'password' => 'rahasia123'])
            ->assertOk()->json('token');

        $this->withToken($token)->getJson('/api/me')->assertOk()->assertJsonPath('email', 'ani@student.pens.ac.id');
        $this->withToken($token)->postJson('/api/logout')->assertOk();

        $this->app['auth']->forgetGuards();
        $this->withToken($token)->getJson('/api/me')->assertUnauthorized();
    }

    public function test_wrong_password_is_rejected(): void
    {
        User::factory()->create(['email' => 'ani@student.pens.ac.id', 'password_hash' => 'rahasia123']);

        $this->postJson('/api/login', ['email' => 'ani@student.pens.ac.id', 'password' => 'salah'])
            ->assertUnprocessable()
            ->assertJsonPath('errors.email.0', 'Email atau kata sandi salah.');
    }

    public function test_login_is_rate_limited(): void
    {
        RateLimiter::clear('login');
        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/login', ['email' => 'x@student.pens.ac.id', 'password' => 'salah'])->assertUnprocessable();
        }
        $this->postJson('/api/login', ['email' => 'x@student.pens.ac.id', 'password' => 'salah'])->assertStatus(429);
    }

    public function test_protected_endpoint_requires_auth(): void
    {
        $this->getJson('/api/me')->assertUnauthorized()->assertJsonPath('message', 'Sesi Anda berakhir. Silakan masuk kembali.');
    }
}
