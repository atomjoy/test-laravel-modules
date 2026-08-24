<?php

namespace Modules\Blog\app\Policies;

use App\Models\User;
use Modules\Blog\app\Models\Article;
use Illuminate\Auth\Access\HandlesAuthorization;

class ArticlePolicy
{
    use HandlesAuthorization;

    public function before(User $user, string $ability): bool|null
    {
        if ($user->isModerator()) {
            return true;
        }

        return null;
    }

    public function viewAny(?User $user): bool
    {        
        dd('Uruchomiono Policy!');
        
        return true; 
    }

    public function view(User $user, Article $article): bool
    {
        return $user->id === $article->user_id;
    }

    public function create(User $user): bool
    {        
        return true;
    }

    public function update(User $user, Article $article): bool
    {
        return $user->id === $article->user_id;
    }

    public function delete(User $user, Article $article): bool
    {        
        return $user->id === $article->user_id;
    }

    public function restore(User $user, Article $article): bool
    {
        return $user->id === $article->user_id;
    }

    public function forceDelete(User $user, Article $article): bool
    {        
        return $user->id === $article->user_id;
    }
}
