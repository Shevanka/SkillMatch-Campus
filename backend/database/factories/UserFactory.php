<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    protected $model = User::class;

    public function definition(): array
    {
        return [
            'full_name' => fake()->name(),
            'email' => fake()->unique()->userName().'@student.example.ac.id',
            'password_hash' => 'password',
            'study_program' => 'Teknik Informatika',
            'cohort_year' => 2024,
            'domicile' => 'Surabaya',
            'preferred_mode' => 'Hybrid',
            'goal' => 'Competition',
            'open_to_collaborate' => true,
        ];
    }
}
