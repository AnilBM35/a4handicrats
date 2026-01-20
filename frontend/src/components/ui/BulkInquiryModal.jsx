import React, { useState } from 'react';
import Modal from './Modal';
import Button from './Button';
import Input from './Input';
import { Package, MessageSquare, Send, Calculator } from 'lucide-react';
import { apiService } from '../../api/apiService';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import imagePathService from '../../services/imageLocation/imagePath';

const BulkInquiryModal = ({ isOpen, onClose, product }) => {
    const { user, isAuthenticated } = useAuth();
    const [quantity, setQuantity] = useState(20);
    const [customization, setCustomization] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!isAuthenticated) {
            toast.error('Please login to submit a bulk inquiry');
            return;
        }

        if (quantity < 10) {
            toast.error('Minimum bulk quantity is 10 units');
            return;
        }

        setLoading(true);
        try {
            const response = await apiService.submitBulkRequest({
                userId: user.id,
                productId: product.id,
                quantity: parseInt(quantity),
                customizationDetails: customization
            });

            if (response.status === 'success') {
                toast.success('Your bulk inquiry has been submitted! We will contact you soon with a quote.');
                onClose();
            }
        } catch (error) {
            console.error('Error submitting bulk inquiry:', error);
            toast.error('Failed to submit inquiry. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Request Bulk Quote">
            <div className="p-6">
                <div className="flex items-center space-x-4 mb-8 p-4 bg-blue-50 rounded-2xl border border-blue-100">
                    <div className="w-16 h-16 rounded-xl overflow-hidden border-2 border-white shadow-sm flex-shrink-0">
                        <img
                            src={imagePathService.getImageUrl(product?.imagePath || product?.imagePaths?.[0] || product?.image)}
                            alt={product?.name}
                            className="w-full h-full object-cover"
                        />
                    </div>
                    <div>
                        <h3 className="font-bold text-gray-900">{product?.name}</h3>
                        <p className="text-sm text-gray-500">Retail Price: Rs. {product?.price}</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center">
                            <Package className="w-4 h-4 mr-2 text-blue-600" />
                            Required Quantity (Min: 10)
                        </label>
                        <Input
                            type="number"
                            min="10"
                            value={quantity}
                            onChange={(e) => setQuantity(e.target.value)}
                            placeholder="Enter quantity"
                            required
                            className="text-lg font-bold"
                        />
                        <p className="mt-2 text-xs text-gray-500 flex items-center">
                            <Calculator className="w-3 h-3 mr-1" />
                            Higher quantities typically receive better unit prices.
                        </p>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center">
                            <MessageSquare className="w-4 h-4 mr-2 text-blue-600" />
                            Customization & Notes
                        </label>
                        <textarea
                            value={customization}
                            onChange={(e) => setCustomization(e.target.value)}
                            placeholder="Example: Corporate logos, specific color themes, or delivery deadlines..."
                            className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none min-h-[120px] resize-none"
                        />
                    </div>

                    <div className="pt-4 flex gap-4">
                        <Button
                            type="button"
                            variant="outline"
                            className="flex-1"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            className="flex-1 shadow-lg shadow-blue-200"
                            disabled={loading}
                        >
                            {loading ? (
                                <span className="flex items-center">
                                    <span className="animate-spin mr-2 h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
                                    Submitting...
                                </span>
                            ) : (
                                <span className="flex items-center">
                                    <Send className="w-4 h-4 mr-2" />
                                    Submit Request
                                </span>
                            )}
                        </Button>
                    </div>
                </form>

                <div className="mt-8 p-4 bg-gray-50 rounded-xl border border-gray-100">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Process Info</h4>
                    <p className="text-xs text-gray-500 leading-relaxed">
                        Upon submission, our team will review your requirements and provide a custom quote within 24-48 business hours.
                        You can track your inquiry status in the <strong>Bulk Orders</strong> section of your dashboard.
                    </p>
                </div>
            </div>
        </Modal>
    );
};

export default BulkInquiryModal;
