import AppLayout from "@/layouts/app-layout";
import { Head, router } from "@inertiajs/react";
import type { Role } from "@/types/models/role";
import type { Permission } from "@/types/models/permission";
import { route } from "ziggy-js";
import { useMemo, useState } from "react";
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Card,
    CardHeader,
    CardTitle,
    CardContent,
    CardFooter,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";

export default function Index({
    role,
    permissions,
    assignedPermissions,
    grantablePermissions,
}: {
    role: { data: Role };
    permissions: { data: Permission[] };
    assignedPermissions: number[];
    /** Permissions the current admin holds, and so may grant or remove. */
    grantablePermissions: number[];
}) {
    const [selected, setSelected] = useState<number[]>(assignedPermissions);

    const { grouped, allActions } = useMemo(() => {
        const actionsSet = new Set<string>();
        const grouped: Record<string, Record<string, number>> = {};

        permissions.data.forEach((permission) => {
            // "view-blog-post" -> action "view", resource "blog-post"
            const [action, ...rest] = permission.name.split("-");
            const resource = rest.join("-");
            if (!action || !resource) return;

            actionsSet.add(action);
            if (!grouped[resource]) grouped[resource] = {};
            grouped[resource][action] = permission.id;
        });

        return {
            grouped,
            allActions: Array.from(actionsSet).sort(), // sorted for cleaner UI
        };
    }, [permissions]);

    const togglePermission = (id: number) => {
        setSelected((prev) =>
            prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id],
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        router.post(
            route("system.roles.store-assign-permissions", role.data.id),
            {
                permissions: selected,
            },
        );
    };

    return (
        <AppLayout
            breadcrumbs={[
                {
                    title: "Manage Roles",
                    href: route("system.roles.index"),
                },
                { title: "Assign Permissions", href: "#" },
            ]}
        >
            <Head title="Assign Permissions" />

            <div className="p-4 space-y-6">
                <h1 className="text-xl font-bold">
                    Assign Permissions to {role.data.name}
                </h1>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>
                                Manage the permissions assigned to this role
                            </CardTitle>
                        </CardHeader>

                        <CardContent className="overflow-x-auto p-0">
                            <Table>
                                <TableCaption>
                                    Manage the permissions assigned to this
                                    role.
                                </TableCaption>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-[200px]">
                                            Resource
                                        </TableHead>
                                        {allActions.map((action) => (
                                            <TableHead
                                                key={action}
                                                className="text-center capitalize"
                                            >
                                                {action}
                                            </TableHead>
                                        ))}
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {Object.entries(grouped).map(
                                        ([resource, perms]) => (
                                            <TableRow key={resource}>
                                                <TableCell className="capitalize font-medium">
                                                    {resource}
                                                </TableCell>
                                                {allActions.map((action) => (
                                                    <TableCell
                                                        key={action}
                                                        className="text-center"
                                                    >
                                                        {perms[action] ? (
                                                            <Checkbox
                                                                disabled={
                                                                    !grantablePermissions.includes(
                                                                        perms[
                                                                            action
                                                                        ],
                                                                    )
                                                                }
                                                                checked={selected.includes(
                                                                    perms[
                                                                        action
                                                                    ],
                                                                )}
                                                                onCheckedChange={() =>
                                                                    togglePermission(
                                                                        perms[
                                                                            action
                                                                        ],
                                                                    )
                                                                }
                                                            />
                                                        ) : (
                                                            <span className="text-gray-400">
                                                                -
                                                            </span>
                                                        )}
                                                    </TableCell>
                                                ))}
                                            </TableRow>
                                        ),
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>

                        <CardFooter className="justify-end">
                            <Button type="submit" className="mt-4">
                                Save Permissions
                            </Button>
                        </CardFooter>
                    </Card>
                </form>
            </div>
        </AppLayout>
    );
}
