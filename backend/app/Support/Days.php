<?php

namespace App\Support;

/** Hari ISO-8601: 1 = Senin ... 7 = Minggu. */
final class Days
{
    public const NAMES = [1 => 'Senin', 2 => 'Selasa', 3 => 'Rabu', 4 => 'Kamis', 5 => 'Jumat', 6 => 'Sabtu', 7 => 'Minggu'];

    /** Bagian hari untuk menampilkan availability secara umum (tanpa jam persis). */
    private const PERIODS = [
        'Pagi' => ['05:00', '11:00'],
        'Siang' => ['11:00', '15:00'],
        'Sore' => ['15:00', '18:00'],
        'Malam' => ['18:00', '24:00'],
    ];

    public static function name(int $day): string
    {
        return self::NAMES[$day] ?? (string) $day;
    }

    /** "19:00:00" atau "19:00" menjadi "19.00" (format Indonesia). */
    public static function time(string $time): string
    {
        return str_replace(':', '.', substr($time, 0, 5));
    }

    /**
     * Ringkas slot menjadi hari + bagian hari, mis. [['day' => 6, 'day_name' => 'Sabtu', 'periods' => ['Pagi', 'Siang']]].
     *
     * @param  iterable<array{day_of_week:int,start_time:string,end_time:string}|object>  $slots
     */
    public static function generalize(iterable $slots): array
    {
        $byDay = [];
        foreach ($slots as $slot) {
            $slot = (array) (is_object($slot) && method_exists($slot, 'toArray') ? $slot->toArray() : $slot);
            $start = substr($slot['start_time'], 0, 5);
            $end = substr($slot['end_time'], 0, 5);
            foreach (self::PERIODS as $label => [$pStart, $pEnd]) {
                if ($start < $pEnd && $end > $pStart) {
                    $byDay[$slot['day_of_week']][$label] = true;
                }
            }
        }
        ksort($byDay);

        $result = [];
        foreach ($byDay as $day => $periods) {
            $ordered = array_values(array_filter(array_keys(self::PERIODS), fn ($p) => isset($periods[$p])));
            $result[] = ['day' => $day, 'day_name' => self::name($day), 'periods' => $ordered];
        }

        return $result;
    }
}
