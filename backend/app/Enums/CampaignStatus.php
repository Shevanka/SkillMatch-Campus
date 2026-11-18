<?php

namespace App\Enums;

enum CampaignStatus: string
{
    case Draft = 'Draft';
    case Open = 'Open';
    case Closed = 'Closed';
    case InProgress = 'In Progress';
    case Completed = 'Completed';
}
