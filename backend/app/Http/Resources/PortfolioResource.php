<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PortfolioResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'portfolio_id' => $this->portfolio_id,
            'title' => $this->title,
            'description' => $this->description,
            'project_url' => $this->project_url,
            'project_date' => $this->project_date?->format('Y-m-d'),
            'created_at' => $this->created_at,
        ];
    }
}
