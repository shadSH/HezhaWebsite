<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Modules\System\Menu\App\Enums\MenuLocation;
use Modules\System\Menu\App\Models\Menu;

/**
 * Demo menus (header with submenus, and a footer) for trying the menu
 * builder. Not run in production.
 */
class MenuSeeder extends Seeder
{
    public function run(): void
    {
        if (app()->isProduction() || Menu::query()->exists()) {
            return;
        }

        $this->menu('Main menu', 'القائمة الرئيسية', 'مێنووی سەرەکی', MenuLocation::HEADER, [
            ['Home', 'الرئيسية', 'سەرەکی', '/'],
            ['About Us', 'من نحن', 'دەربارەمان', '/about', [
                ['Our Team', 'فريقنا', 'تیمەکەمان', '/team', [
                    ['Executive Team', 'الفريق التنفيذي', 'تیمی جێبەجێکار', '/team/executive'],
                    ['Scientific Team', 'الفريق العلمي', 'تیمی زانستی', '/team/scientific'],
                ]],
                ['Gallery', 'المعرض', 'گالەری', '/gallery'],
            ]],
            ['Contact Us', 'اتصل بنا', 'پەیوەندی', '/contact'],
        ]);

        $this->menu('Footer links', 'روابط التذييل', 'بەستەرەکانی پێپەڕ', MenuLocation::FOOTER, [
            ['About Us', 'من نحن', 'دەربارەمان', '/about'],
            ['Contact Us', 'اتصل بنا', 'پەیوەندی', '/contact'],
        ]);
    }

    /**
     * @param  list<array{0: string, 1: string, 2: string, 3: string, 4?: array}>  $items
     */
    private function menu(string $en, string $ar, string $ku, MenuLocation $location, array $items): void
    {
        $menu = Menu::query()->create([
            'name' => ['en' => $en, 'ar' => $ar, 'ku' => $ku],
            'location' => $location,
        ]);

        $this->items($menu, $items);
    }

    private function items(Menu $menu, array $items, ?int $parentId = null): void
    {
        foreach ($items as $order => $item) {
            $model = $menu->items()->create([
                'parent_id' => $parentId,
                'title' => ['en' => $item[0], 'ar' => $item[1], 'ku' => $item[2]],
                'url' => $item[3],
                'type' => 'page',
                'target' => '_self',
                'order' => $order,
                'status' => 'active',
            ]);

            $this->items($menu, $item[4] ?? [], $model->id);
        }
    }
}
