import { Head, Link, useForm } from "@inertiajs/react";
import WebsiteLayout from "../../layouts/website-layout";

export default function Application() {
    const { data, setData, post, processing, errors } = useForm({
        name: "",
    });

    const onSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route("website.application.store"));
    };

    return (
        <WebsiteLayout>
            <Head title="Application" />
            <div className="container mx-auto px-4 py-12">
                <h1 className="text-3xl font-bold">Application</h1>
                <Link
                    href={route("website.index")}
                    className="mt-4 inline-block text-primary hover:underline"
                >
                    Back to Home
                </Link>
                <form onSubmit={onSubmit} className="mt-8 max-w-md space-y-4">
                    <div>
                        <label
                            htmlFor="name"
                            className="mb-1 block text-sm font-medium"
                        >
                            Name
                        </label>
                        <input
                            id="name"
                            type="text"
                            value={data.name}
                            onChange={(e) => setData("name", e.target.value)}
                            className="w-full rounded-md border border-input bg-background px-3 py-2"
                        />
                        {errors.name && (
                            <p className="mt-1 text-sm text-destructive">
                                {errors.name}
                            </p>
                        )}
                    </div>
                    <button
                        type="submit"
                        disabled={processing}
                        className="rounded-md bg-primary px-4 py-2 text-primary-foreground hover:opacity-90 disabled:opacity-50"
                    >
                        {processing ? "Submitting..." : "Submit"}
                    </button>
                </form>
            </div>
        </WebsiteLayout>
    );
}
