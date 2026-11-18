<?php

namespace App\Enums;

enum CampaignType: string
{
    case StudyGroup = 'Study Group';
    case Competition = 'Competition';
    case Project = 'Project';
    case Research = 'Research';
    case Organization = 'Organization';

    public function goal(): CollaborationGoal
    {
        return match ($this) {
            self::StudyGroup => CollaborationGoal::Study,
            self::Competition => CollaborationGoal::Competition,
            self::Project => CollaborationGoal::Project,
            self::Research => CollaborationGoal::Research,
            self::Organization => CollaborationGoal::Organization,
        };
    }
}
