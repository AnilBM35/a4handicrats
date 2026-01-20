import React, { useState } from 'react';
import { Star, X, Send } from 'lucide-react';
import Button from './Button';
import Card from './Card';
import { apiService } from '../../api/apiService';
import { toast } from 'react-toastify';

const ReviewModal = ({ isOpen, onClose, products, userId }) => {
    const [reviews, setReviews] = useState(
        products.reduce((acc, product) => {
            acc[product.id] = { rating: 5, content: '' };
            return acc;
        }, {})
    );
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!isOpen) return null;

    const handleRatingChange = (productId, rating) => {
        setReviews(prev => ({
            ...prev,
            [productId]: { ...prev[productId], rating }
        }));
    };

    const handleContentChange = (productId, content) => {
        setReviews(prev => ({
            ...prev,
            [productId]: { ...prev[productId], content }
        }));
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);
        try {
            const reviewPromises = Object.entries(reviews).map(([productId, data]) => {
                return apiService.addProductReview({
                    userId,
                    productId: parseInt(productId),
                    rating: data.rating,
                    content: data.content
                });
            });

            await Promise.all(reviewPromises);
            toast.success('Thank you for your feedback!', { position: 'top-right' });
            onClose();
        } catch (err) {
            console.error('Error submitting reviews:', err);
            toast.error('Failed to submit reviews. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto p-0 relative shadow-2xl">
                <div className="sticky top-0 bg-white border-b p-6 flex items-center justify-between z-10">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Rate Your Experience</h2>
                        <p className="text-gray-600">How would you rate the products in your order?</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <X className="w-6 h-6 text-gray-500" />
                    </button>
                </div>

                <div className="p-6 space-y-8">
                    {products.map((product) => (
                        <div key={product.id} className="flex flex-col md:flex-row gap-6 pb-8 border-b last:border-b-0">
                            <div className="w-24 h-24 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden">
                                <img
                                    src={product.imagePath || product.image || '/placeholder.png'}
                                    alt={product.name}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div className="flex-1 space-y-4">
                                <h3 className="text-lg font-bold text-gray-900">{product.name}</h3>

                                <div className="flex items-center space-x-2">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            onMouseEnter={() => { } /* Optional: hover effect */}
                                            onClick={() => handleRatingChange(product.id, star)}
                                            className="transition-transform hover:scale-110 focus:outline-none"
                                        >
                                            <Star
                                                className={`w-8 h-8 ${star <= reviews[product.id].rating
                                                        ? 'text-yellow-400 fill-current'
                                                        : 'text-gray-300'
                                                    }`}
                                            />
                                        </button>
                                    ))}
                                    <span className="ml-2 font-semibold text-gray-700">
                                        {reviews[product.id].rating}/5
                                    </span>
                                </div>

                                <textarea
                                    placeholder="Tell us what you liked or how we can improve..."
                                    value={reviews[product.id].content}
                                    onChange={(e) => handleContentChange(product.id, e.target.value)}
                                    className="w-full p-4 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none min-h-[100px] bg-gray-50 transition-all focus:bg-white"
                                />
                            </div>
                        </div>
                    ))}
                </div>

                <div className="sticky bottom-0 bg-white border-t p-6 flex justify-end space-x-3 z-10">
                    <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
                        Skip for now
                    </Button>
                    <Button onClick={handleSubmit} disabled={isSubmitting} className="px-8">
                        {isSubmitting ? (
                            <div className="flex items-center">
                                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                                Submitting...
                            </div>
                        ) : (
                            <div className="flex items-center">
                                <Send className="w-4 h-4 mr-2" />
                                Submit Reviews
                            </div>
                        )}
                    </Button>
                </div>
            </Card>
        </div>
    );
};

export default ReviewModal;
