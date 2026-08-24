<?php

namespace Modules\Blog\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Gate;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Modules\Blog\app\Models\Article;

/**
 * Create new module:
 * php artisan module:make Blog --inertia
 * php artisan module:make-inertia-page Contacts/Index Blog
 * php artisan module:make-inertia-component Button Blog
 * php artisan module:make-inertia-component UI/Modal Blog
 * php artisan module:make-policy PostPolicy Blog
 */
class ArticleController extends Controller
{
    /**
     * Display a listing of the resource.
     */    
    public function index()
    {
        // Auth::loginUsingId(1);

        $articles = [
            ['id' => 1, 'title' => 'Pierwszy wpis na blogu', 'content' => 'Treść pierwszego wpisu...'],
            ['id' => 2, 'title' => 'Nowości w Laravel', 'content' => 'Treść o nowościach...'],
        ];        
        
        // Gate::authorize('viewAny', Article::class);

        // $articles = Article::latest()->paginate(25);


        return Inertia::render('Blog::Articles/Index', [
            'title' => 'Articles',
            'resources' => $articles
        ]);        
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        // Sprawdza czy zalogowany użytkownik może tworzyć (zawsze true wg. Policy)
        Gate::authorize('create', Article::class);
        return Inertia::render('Blog::Articles/Create');
    }

    /**
     * Store a newly created resource in storage.
     */    
    public function store(Request $request)
    {
        Gate::authorize('create', Article::class);
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'required|string',
        ]);                
        $request->user()->articles()->create($validated);
        return back()->with('success', 'Article has been created.');
    }

    /**
     * Show the specified resource.
     */
    public function show(Request $request, Article $article)
    {        
        Gate::authorize('view', $article);
        return Inertia::render('Blog::Articles/Show', [
            'resource' => $article,
            'can' => [
                'update' => $request->user()->can('update', $article),
                'delete' => $request->user()->can('delete', $article),
            ]
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Article $article)
    {        
        Gate::authorize('update', $article);
        return Inertia::render('Blog::Articles/Edit', [
            'article' => $article
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Article $article)
    {
        Gate::authorize('update', $article);
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'required|string',
        ]);
        $article->update($validated);
        return redirect()->route('articles.index')
            ->with('success', 'Artykuł został zaktualizowany.');
    }

    /**
     * Remove the specified resource from storage.
     */    
    public function destroy(Article $article) {        
        Gate::authorize('delete', $article); 
        $article->delete();
        return back();
    }
}
