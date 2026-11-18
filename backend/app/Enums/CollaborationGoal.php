<?php

namespace App\Enums;

enum CollaborationGoal: string
{
    case Study = 'Study';
    case Competition = 'Competition';
    case Project = 'Project';
    case Research = 'Research';
    case Organization = 'Organization';
}
