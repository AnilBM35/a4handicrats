import React from 'react';
import { Star, StarHalf } from 'lucide-react';

const RatingStars = ({ rating, count, size = "md" }) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    const starSizes = {
        sm: "w-4 h-4",
        md: "w-5 h-5",
        lg: "w-6 h-6"
    };

    const currentSize = starSizes[size] || starSizes.md;

    return (
        <div className="flex items-center space-x-1">
            <div className="flex items-center">
                {[...Array(fullStars)].map((_, i) => (
                    <Star key={`full-${i}`} className={`${currentSize} text-yellow-500 fill-current`} />
                ))}
                {hasHalfStar && (
                    <div className="relative">
                        <Star className={`${currentSize} text-gray-300 fill-current`} />
                        <div className="absolute top-0 left-0 w-1/2 overflow-hidden">
                            <Star className={`${currentSize} text-yellow-500 fill-current`} />
                        </div>
                    </div>
                )}
                {[...Array(emptyStars)].map((_, i) => (
                    <Star key={`empty-${i}`} className={`${currentSize} text-gray-300 fill-current`} />
                ))}
            </div>
            {count !== undefined && (
                <span className="text-sm text-gray-500 ml-2">({count})</span>
            )}
        </div>
    );
};

export default RatingStars;
