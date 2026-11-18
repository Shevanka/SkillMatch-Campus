<?php

namespace App\Enums;

enum CollaborationMode: string
{
    case Online = 'Online';
    case Offline = 'Offline';
    case Hybrid = 'Hybrid';
}
