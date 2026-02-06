<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // Personal Information
            $table->string('full_name')->nullable()->after('name');
            $table->string('nid', 20)->nullable()->after('full_name'); // National ID
            $table->date('date_of_birth')->nullable()->after('nid');
            $table->string('phone', 20)->nullable()->after('date_of_birth');
            $table->string('address')->nullable()->after('phone');
            $table->string('city')->nullable()->after('address');
            $table->string('country')->nullable()->after('city');
            $table->string('profile_photo_path')->nullable()->after('avatar_url');
            
            // Professional Information
            $table->string('job_title')->nullable()->after('headline');
            $table->json('education')->nullable()->after('bio'); // Array of education entries
            $table->json('work_experience')->nullable()->after('education'); // Array of work experience
            $table->json('certifications')->nullable()->after('work_experience'); // Array of certifications
            $table->json('languages')->nullable()->after('certifications'); // Array of languages
            $table->text('summary')->nullable()->after('languages'); // Professional summary
            
            // CV completion status
            $table->boolean('cv_completed')->default(false)->after('is_active');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'full_name',
                'nid',
                'date_of_birth',
                'phone',
                'address',
                'city',
                'country',
                'profile_photo_path',
                'job_title',
                'education',
                'work_experience',
                'certifications',
                'languages',
                'summary',
                'cv_completed',
            ]);
        });
    }
};
