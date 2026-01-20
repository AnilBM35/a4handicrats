import React, { useState } from 'react';
import { Star, Send, Loader2 } from 'lucide-react';
import { apiService } from '../../api/apiService';
import { toast } from 'react-toastify';
import Button from './Button';

const ReviewForm = ({ productId, userId, onReviewSubmitted }) => {
    const [rating, setRating] = useState(5);
    const [hover, setHover] = useState(null);
    const [content, setContent] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!content.trim()) {
            toast.warning('Please provide some feedback in your review.');
            return;
        }

        setIsSubmitting(true);
        try {
            const response = await apiService.addProductReview({
                userId,
                productId,
                rating,
                content
            });

            if (response.status === 'success') {
                toast.success('Thank you for your feedback!');
                setContent('');
                setRating(5);
                if (onReviewSubmitted) onReviewSubmitted();
            }
        } catch (err) {
            console.error('Error submitting review:', err);
            toast.error(err.message || 'Failed to submit review. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-8">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Rate this Product</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Your Rating</label>
                    <div className="flex items-center space-x-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <button
                                key={star}
                                type="button"
                                className="focus:outline-none transition-transform hover:scale-110"
                                onClick={() => setRating(star)}
                                onMouseEnter={() => setHover(star)}
                                onMouseLeave={() => setHover(null)}
                            >
                                <Star
                                    className={`w-8 h-8 ${star <= (hover || rating)
                                            ? 'text-yellow-400 fill-current'
                                            : 'text-gray-200'
                                        }`}
                                />
                            </button>
                        ))}
                        <span className="ml-3 text-sm font-semibold text-gray-600">
                            {rating} out of 5
                        </span>
                    </div>
                </div>

                <div>
                    <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-2">
                        Your Review
                    </label>
                    <textarea
                        id="content"
                        rows={4}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none resize-none"
                        placeholder="Share your experience with this product..."
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                    />
                </div>

                <div className="flex justify-end">
                    <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 px-6"
                    >
                        {isSubmitting ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <Send className="w-5 h-5" />
                        )}
                        <span>{isSubmitting ? 'Submitting...' : 'Post Review'}</span>
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default ReviewForm;
