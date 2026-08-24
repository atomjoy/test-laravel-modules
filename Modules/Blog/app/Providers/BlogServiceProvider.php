<?php

namespace Modules\Blog\Providers;

use Nwidart\Modules\Support\ModuleServiceProvider;
use Modules\Blog\app\Models\Article;
use Modules\Blog\app\Policies\ArticlePolicy;
use Illuminate\Support\Facades\Gate;
use Illuminate\Console\Scheduling\Schedule;

class BlogServiceProvider extends ModuleServiceProvider
{
    /**
     * The name of the module.
     */
    protected string $name = 'Blog';

    /**
     * The lowercase version of the module name.
     */
    protected string $nameLower = 'blog';

    protected array $policyList = [
        Article::class => ArticlePolicy::class,
    ];

    /**
     * Command classes to register.
     *
     * @var string[]
     */
    // protected array $commands = [];

    /**
     * Provider classes to register.
     *
     * @var string[]
     */
    protected array $providers = [
        EventServiceProvider::class,
        RouteServiceProvider::class,
    ];    

    /**
     * Define module schedules.
     * 
     * @param $schedule
     */
    // protected function configureSchedules(Schedule $schedule): void
    // {
    //     $schedule->command('inspire')->hourly();
    // }

    public function boot(): void
    {
        parent::boot();

        $this->registerPolicies();
    }

    protected function registerPolicies(): void
    {
        foreach ($this->policyList as $model => $policy) {
            Gate::policy($model, $policy);
        }
    }
}
