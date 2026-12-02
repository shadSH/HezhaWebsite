<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Modules\System\Settings\App\Models\Settings;

class SettingsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        if (! Settings::query()->exists()) {
            Settings::factory()->state([
                // The project serves Kurdistan / Iraq; change it on the settings page.
                'timezone' => 'Asia/Baghdad',
                'web_name' => [
                    'en' => 'Laravel React Structure',
                    'ar' => 'هيكلية Laravel و React',
                    'ku' => 'پێکهاتەی Laravel و React',
                ],

                'web_title' => [
                    'en' => 'Laravel React Structure - Modern Full Stack Starter',
                    'ar' => 'هيكلية Laravel و React - نقطة بداية حديثة للتطوير الكامل',
                    'ku' => 'پێکهاتەی Laravel و React - دەستپێکی مۆدێرن بۆ پەرەپێدانی تەواوی سیستەم',
                ],

                'web_description' => [
                    'en' => 'A modern Laravel and React starter structure designed to help developers build scalable, maintainable, and production-ready web applications with ease.',
                    'ar' => 'هيكلية حديثة مبنية على Laravel و React لمساعدة المطورين على بناء تطبيقات ويب قابلة للتوسع وسهلة الصيانة وجاهزة للإنتاج.',
                    'ku' => 'پێکهاتەیەکی مۆدێرن بە Laravel و React بۆ یارمەتیدانی پەرەپێدەران لە دروستکردنی وێب ئەپلیکەیشنەکانی گەورە، ئاسان لە پاراستن و ئامادە بۆ بەکارهێنانی بەرهەم.',
                ],
            ])->create();
        }
    }
}
