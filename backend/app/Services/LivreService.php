<?php

namespace App\Services;

use App\DTOs\Livre\CreateLivreDTO;
use App\Models\Livre;
use Illuminate\Database\Eloquent\Collection;

class LivreService
{
    public function getAll(): Collection
    {
        return Livre::orderBy('id')->get();
    }

    public function getById(int $id): Livre
    {
        return Livre::findOrFail($id);
    }

    public function create(CreateLivreDTO $dto): Livre
    {
        return Livre::create($dto->toArray());
    }
}
