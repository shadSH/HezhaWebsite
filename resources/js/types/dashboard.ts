import { User } from "@/types/models/user";
import { Post } from "@/types/models/post";
import { Category } from "@/types/models/category";

export interface DashboardStats {
    users: {
        total: number;
        active: number;
        inactive: number;
        thisMonth: number;
    };
    posts: {
        total: number;
        published: number;
        draft: number;
        thisWeek: number;
        thisMonth: number;
    };
    categories: {
        total: number;
        withPosts: number;
    };
}

export interface CategoryWithPostsCount extends Category {
    posts_count: number;
}

export interface PostOverTime {
    date: string;
    count: number;
    status: string;
}

export interface DashboardData {
    title: string;
    stats: DashboardStats;
    recentUsers: User[];
    recentPosts: Post[];
    postsByCategory: CategoryWithPostsCount[];
    postsOverTime: PostOverTime[];
}

export interface DashboardProps {
    dashboard: DashboardData;
}
