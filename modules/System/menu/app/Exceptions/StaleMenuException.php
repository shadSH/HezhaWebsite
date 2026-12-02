<?php

namespace Modules\System\Menu\App\Exceptions;

use RuntimeException;

/**
 * The menu was saved by someone else after the editor was opened.
 */
class StaleMenuException extends RuntimeException
{
    public function __construct()
    {
        parent::__construct('The menu was changed by someone else. Reload the page and try again.');
    }
}
