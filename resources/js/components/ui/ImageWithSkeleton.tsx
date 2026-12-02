import React, { useState } from "react";

// Reusable Image with Skeleton Component
interface ImageWithSkeletonProps {
    src: string;
    alt: string;
    className?: string;
    skeletonClassName?: string;
    width?: string;
    height?: string;
    rounded?: string;
    objectFit?: "cover" | "contain" | "fill" | "none" | "scale-down";
    priority?: boolean;
    onLoad?: () => void;
    onError?: () => void;
}

const ImageWithSkeleton: React.FC<ImageWithSkeletonProps> = ({
    src,
    alt,
    className = "",
    skeletonClassName = "",
    width = "w-full",
    height = "h-48",
    rounded = "rounded-lg",
    objectFit = "cover",
    priority = false,
    onLoad,
    onError,
}) => {
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);

    const handleLoad = () => {
        setIsLoading(false);
        onLoad?.();
    };

    const handleError = () => {
        setIsLoading(false);
        setHasError(true);
        onError?.();
    };

    const skeletonBaseClasses = `${width} ${height} bg-gray-200 ${rounded} overflow-hidden relative`;
    const imageBaseClasses = `${width} ${height} ${rounded} object-${objectFit} transition-opacity duration-300`;

    return (
        <div className={`relative ${className}`}>
            {/* Skeleton Loader */}
            {isLoading && (
                <div className={`${skeletonBaseClasses} ${skeletonClassName}`}>
                    {/* Base skeleton */}
                    <div className="w-full h-full bg-gray-200"></div>

                    {/* Shimmer overlay */}
                    <div
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent bg-[length:200%_100%]"
                        style={{
                            animation: "shimmer 2s infinite",
                        }}
                    ></div>

                    {/* Subtle pulse effect */}
                    <div className="absolute inset-0 bg-gray-300/20 animate-pulse"></div>

                    {/* Icon placeholder */}
                    <div className="absolute inset-0 flex items-center justify-center">
                        <svg
                            className="w-8 h-8 text-gray-400/50"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                        >
                            <path
                                fillRule="evenodd"
                                d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z"
                                clipRule="evenodd"
                            />
                        </svg>
                    </div>
                </div>
            )}

            {/* Error State */}
            {hasError && (
                <div
                    className={`${skeletonBaseClasses} bg-gray-100 border-2 border-dashed border-gray-300`}
                >
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400">
                        <svg
                            className="w-8 h-8 mb-2"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.728-.833-2.498 0L4.316 16.5c-.77.833.192 2.5 1.732 2.5z"
                            />
                        </svg>
                        <span className="text-xs">Failed to load</span>
                    </div>
                </div>
            )}

            {/* Actual Image */}
            <img
                src={src}
                alt={alt}
                className={`${imageBaseClasses} ${isLoading ? "opacity-0 absolute inset-0" : "opacity-100"} ${hasError ? "hidden" : ""}`}
                onLoad={handleLoad}
                onError={handleError}
                loading={priority ? "eager" : "lazy"}
            />
        </div>
    );
};

export default ImageWithSkeleton;
