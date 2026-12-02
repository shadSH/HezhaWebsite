import React from "react";
import ImageWithSkeleton from "../ImageWithSkeleton";

interface BlogCardProps {
    id: string;
    title: string;
    description: string;
    imageUrl: string;
    category: string;
    createdAt: string;
    lang: string;
}

const BlogCardWithImageSkeleton: React.FC<BlogCardProps> = ({
    id,
    title,
    description,
    imageUrl,
    category,
    createdAt,
    lang,
}) => {
    const isRTL = lang === "ku" || lang === "ar";

    return (
        <article className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 group">
            {/* Image with Skeleton */}
            <div className="relative overflow-hidden">
                <ImageWithSkeleton
                    src={imageUrl}
                    alt={title}
                    height="h-48"
                    rounded="rounded-t-lg"
                    objectFit="cover"
                    className="group-hover:scale-105 transition-transform duration-300"
                    onLoad={() => console.log("Image loaded!")}
                    onError={() => console.log("Image failed to load")}
                />

                {/* Category badge overlay */}
                <div className="absolute top-3 left-3 bg-mainColor/90 text-white px-2 py-1 rounded-full text-xs font-medium">
                    {category}
                </div>
            </div>

            {/* Content */}
            <div className="p-4 space-y-3">
                {/* Title */}
                <h3
                    className={`font-semibold text-lg leading-tight line-clamp-2 group-hover:text-mainColor transition-colors ${
                        isRTL ? "text-right" : "text-left"
                    }`}
                >
                    {title}
                </h3>

                {/* Description */}
                <p
                    className={`text-gray-600 text-sm line-clamp-3 ${isRTL ? "text-right" : "text-left"}`}
                >
                    {description}
                </p>

                {/* Meta info */}
                <div
                    className={`flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-100 ${
                        isRTL ? "flex-row-reverse" : ""
                    }`}
                >
                    <span>{createdAt}</span>
                    <span
                        className={`text-mainColor hover:underline cursor-pointer ${isRTL ? "mr-auto" : "ml-auto"}`}
                    >
                        {lang === "en"
                            ? "Read more"
                            : lang === "ku"
                              ? "زیاتر بخوێنەوە"
                              : "اقرأ المزيد"}
                    </span>
                </div>
            </div>
        </article>
    );
};

export default BlogCardWithImageSkeleton;
