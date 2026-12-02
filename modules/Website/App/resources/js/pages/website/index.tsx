import { Head, Link } from "@inertiajs/react";
import WebsiteLayout from "../../layouts/website-layout";

export default function Index() {
    return (
        <WebsiteLayout>
            <Head title="Home" />
            <div className="container mx-auto px-4 py-12">
                <h1 className="text-3xl font-bold">Welcome</h1>
                <p className="mt-4 text-muted-foreground">
                    This is the public website home page.
                </p>
                <Link
                    href="/application"
                    className="mt-6 inline-block rounded-md bg-primary px-4 py-2 text-primary-foreground hover:opacity-90"
                >
                    Go to Application
                </Link>
            </div>
        </WebsiteLayout>
    );
}
