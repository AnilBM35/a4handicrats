import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Package,
    Clock,
    MessageSquare,
    ShieldCheck,
    Calculator,
    ArrowRight,
    List,
    FileText,
    BadgeCheck,
    Building2,
    Truck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { apiService } from '../../api/apiService';
import { toast } from 'react-toastify';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import ChatInterface from '../../components/ui/ChatInterface';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import imagePathService from '../../services/imageLocation/imagePath';

const BulkOrders = () => {
    const { user, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState(() => localStorage.getItem('bulkOrdersActiveTab') || 'info');

    useEffect(() => {
        localStorage.setItem('bulkOrdersActiveTab', activeTab);
    }, [activeTab]);
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(false);
    const [activeInquiryForChat, setActiveInquiryForChat] = useState(null);

    const [activeInquiryForDetails, setActiveInquiryForDetails] = useState(null);
    const [unreadCounts, setUnreadCounts] = useState({});

    const handleProceedToCheckout = (inquiry) => {
        navigate('/checkout', { state: { bulkOrder: inquiry } });
    };

    useEffect(() => {
        const fetchUnread = async () => {
            if (!requests.length) return;
            const counts = {};
            await Promise.all(requests.map(async (req) => {
                try {
                    const res = await apiService.getChatUnreadCount(req.id, user.id);
                    if (res.status === 'success') {
                        counts[req.id] = res.count;
                    }
                } catch (error) {
                    console.error('Error fetching unread count:', error);
                }
            }));
            setUnreadCounts(counts);
        };

        if (activeTab === 'my-requests' && requests.length > 0) {
            fetchUnread();
            const interval = setInterval(fetchUnread, 15000);
            return () => clearInterval(interval);
        }
    }, [requests, activeTab, user]);

    useEffect(() => {
        if (activeTab === 'my-requests' && isAuthenticated && user) {
            fetchMyRequests();
        }
    }, [activeTab, isAuthenticated, user]);/* ... existing code ... */

    const fetchMyRequests = async () => {
        setLoading(true);
        try {
            const response = await apiService.getMyBulkRequests(user.id);
            if (response.status === 'success') {
                setRequests(response.data);
            }
        } catch (error) {
            console.error('Error fetching bulk requests:', error);
            toast.error('Failed to load your inquiries');
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'PENDING': return <Badge variant="warning">Under Review</Badge>;
            case 'QUOTED': return <Badge variant="primary">Quote Received</Badge>;
            case 'ACCEPTED': return <Badge variant="success">Accepted</Badge>;
            case 'REJECTED': return <Badge variant="error">Declined</Badge>;
            default: return <Badge>{status}</Badge>;
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* Hero Section */}
            <div className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h1 className="text-4xl lg:text-5xl font-extrabold mb-6">
                        Handcrafted <span className="text-blue-300">at Scale</span>
                    </h1>
                    <p className="text-xl text-blue-100 max-w-3xl mx-auto mb-10">
                        Professional wholesale and corporate solutions for authentic Nepali handicraft.
                        Get custom pricing, guaranteed quality, and dedicated support for your bulk needs.
                    </p>
                    <div className="flex justify-center space-x-4">
                        <Button
                            size="lg"
                            className="bg-white text-blue-700 hover:bg-blue-50 border-none"
                            onClick={() => setActiveTab('info')}
                        >
                            Learn More
                        </Button>
                        <Button
                            size="lg"
                            variant="outline"
                            className="text-white border-white hover:bg-white/10"
                            onClick={() => {
                                if (!isAuthenticated) {
                                    toast.info('Please login to view your inquiries');
                                    navigate('/login');
                                } else {
                                    setActiveTab('my-requests');
                                }
                            }}
                        >
                            My Bulk Quotes
                        </Button>
                    </div>
                </div>
            </div>

            {/* Sub-Navigation */}
            <div className="bg-white border-b sticky top-0 z-10 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-center space-x-8">
                        <button
                            onClick={() => setActiveTab('info')}
                            className={`py-4 px-2 border-b-2 font-medium transition-colors ${activeTab === 'info'
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            Wholesale Benefits
                        </button>
                        <button
                            onClick={() => {
                                if (!isAuthenticated) {
                                    toast.info('Please login to view your requests');
                                    navigate('/login');
                                    return;
                                }
                                setActiveTab('my-requests');
                            }}
                            className={`py-4 px-2 border-b-2 font-medium transition-colors ${activeTab === 'my-requests'
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            My Inquiries {requests.length > 0 && `(${requests.length})`}
                        </button>
                    </div>
                </div>
            </div>

            {/* Content Area */}
            <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
                {activeTab === 'info' ? (
                    <div className="space-y-16">
                        {/* Value Props */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {[
                                {
                                    icon: <Calculator className="w-8 h-8 text-blue-600" />,
                                    title: "Dynamic Pricing",
                                    desc: "Volume-based discounts starting from 20 units. The more you order, the more you save."
                                },
                                {
                                    icon: <BadgeCheck className="w-8 h-8 text-green-600" />,
                                    title: "Quality Assured",
                                    desc: "Every bulk order undergoes rigorous quality checks to maintain artisan standards."
                                },
                                {
                                    icon: <Truck className="w-8 h-8 text-indigo-600" />,
                                    title: "Priority Fulfillment",
                                    desc: "Dedicated production lanes and logistics for corporate and wholesale partners."
                                }
                            ].map((prop, idx) => (
                                <Card key={idx} className="p-8 text-center border-none shadow-md hover:shadow-xl transition-shadow">
                                    <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                                        {prop.icon}
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-900 mb-4">{prop.title}</h3>
                                    <p className="text-gray-600 leading-relaxed">{prop.desc}</p>
                                </Card>
                            ))}
                        </div>

                        {/* How it Works */}
                        <div className="bg-white rounded-3xl p-12 shadow-sm border border-gray-100">
                            <h2 className="text-3xl font-bold text-center mb-12">How to Request a Quote</h2>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                                {[
                                    { step: "1", title: "Select Product", desc: "Find any product on our site." },
                                    { step: "2", title: "Request Quote", desc: "Click 'Bulk Quote' on the product page." },
                                    { step: "3", title: "Wait for Admin", desc: "Our team will review and send a custom price." },
                                    { step: "4", title: "Approve & Pay", desc: "Accept the quote and proceed to checkout." }
                                ].map((step, idx) => (
                                    <div key={idx} className="text-center relative">
                                        <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4 z-10 relative">
                                            {step.step}
                                        </div>
                                        {idx < 3 && (
                                            <div className="hidden md:block absolute top-6 left-1/2 w-full h-0.5 bg-gray-100 -z-0"></div>
                                        )}
                                        <h3 className="font-bold text-gray-900 mb-2">{step.title}</h3>
                                        <p className="text-sm text-gray-500">{step.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* CTA */}
                        <div className="text-center bg-blue-50 rounded-3xl p-12 border border-blue-100">
                            <Building2 className="w-16 h-16 text-blue-600 mx-auto mb-6" />
                            <h2 className="text-3xl font-bold text-gray-900 mb-4">Start Your Inquiry Today</h2>
                            <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
                                Join our network of 500+ global retailers and organizations bringing authentic Nepali craftsmanship to their customers.
                            </p>
                            <Button size="lg" onClick={() => navigate('/products')}>
                                Browse Products to Quote <ArrowRight className="ml-2 w-5 h-5" />
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-6">
                        <h2 className="text-3xl font-bold text-gray-900 mb-8">My Bulk Inquiries</h2>

                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-24">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                                <p className="mt-4 text-gray-500 font-medium">Fetching your inquiries...</p>
                            </div>
                        ) : requests.length === 0 ? (
                            <Card className="p-16 text-center bg-gray-50/50 border-dashed border-2">
                                <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                <h3 className="text-xl font-bold text-gray-900 mb-2">No inquiries yet</h3>
                                <p className="text-gray-500 mb-8">You haven't requested any bulk quotes yet. Visit a product page to get started.</p>
                                <Button onClick={() => navigate('/products')}>Explore Products</Button>
                            </Card>
                        ) : (
                            <div className="space-y-4">
                                {requests.map((req) => (
                                    <Card key={req.id} className="overflow-hidden border-none shadow-md hover:shadow-xl transition-all duration-300">
                                        <div className="flex flex-col lg:flex-row lg:items-center gap-8 p-8">
                                            {/* Product Info */}
                                            <div className="flex items-center space-x-6 lg:w-1/3">
                                                <div className="w-24 h-24 rounded-2xl overflow-hidden shadow-lg border-2 border-white flex-shrink-0">
                                                    <img
                                                        src={imagePathService.getImageUrl(req.product?.imagePath || req.product?.imagePaths?.[0] || req.product?.image)}
                                                        alt={req.product?.name}
                                                        className="w-full h-full object-cover"
                                                    />
                                                </div>
                                                <div>
                                                    <p className="text-xs font-black text-blue-600 uppercase tracking-widest mb-1">Inquiry #{req.id}</p>
                                                    <h3 className="text-xl font-bold text-gray-900 line-clamp-1">{req.product?.name}</h3>
                                                    <p className="text-gray-500 text-sm mt-1">Retail Price: Rs. {req.product?.price}</p>
                                                </div>
                                            </div>

                                            {/* Status and Quantity */}
                                            <div className="grid grid-cols-2 lg:flex lg:items-center lg:space-x-12 lg:w-1/3 border-t lg:border-t-0 pt-6 lg:pt-0">
                                                <div>
                                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-tighter mb-1">Quantity</p>
                                                    <p className="text-2xl font-black text-gray-900">{req.quantity}</p>
                                                    <p className="text-xs text-gray-500 lowercase">units</p>
                                                </div>
                                                <div>
                                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-tighter mb-1">Status</p>
                                                    {getStatusBadge(req.status)}
                                                </div>
                                            </div>

                                            {/* Pricing & Actions */}
                                            <div className="flex items-center justify-between lg:w-1/3 border-t lg:border-t-0 pt-6 lg:pt-0">
                                                <div className="text-left">
                                                    {req.status === 'QUOTED' || req.status === 'ACCEPTED' ? (
                                                        <div>
                                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-tighter mb-1">Quoted Price</p>
                                                            <p className="text-xl font-black text-green-600">
                                                                Rs. {req.quotedUnitPrice}
                                                            </p>
                                                            <p className="text-[10px] text-gray-500 font-bold">
                                                                Total: Rs. {(req.quotedUnitPrice * req.quantity).toFixed(0)}
                                                            </p>
                                                        </div>
                                                    ) : (
                                                        <div>
                                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-tighter mb-1">Est. Total</p>
                                                            <p className="text-xl font-black text-gray-900">
                                                                Rs. {req.product?.price * req.quantity}
                                                            </p>
                                                            <p className="text-[10px] text-gray-400 font-medium">Pending Quote</p>
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="flex space-x-2">
                                                    {req.status === 'ACCEPTED' && (
                                                        <Button
                                                            variant="primary"
                                                            size="sm"
                                                            onClick={() => setActiveInquiryForDetails(req)}
                                                            className="bg-green-600 hover:bg-green-700 text-white font-bold shadow-lg shadow-green-100"
                                                        >
                                                            Review
                                                        </Button>
                                                    )}
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => {
                                                            setActiveInquiryForChat(req);
                                                            apiService.markChatRead(req.id, user.id).then(() => {
                                                                setUnreadCounts(prev => ({ ...prev, [req.id]: 0 }));
                                                            });
                                                        }}
                                                        className="relative"
                                                    >
                                                        <MessageSquare className="w-4 h-4 mr-2" />
                                                        Chat
                                                        {unreadCounts[req.id] > 0 && (
                                                            <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center border-2 border-white">
                                                                !
                                                            </span>
                                                        )}
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>

                                        {req.adminNotes && (
                                            <div className="bg-blue-50 px-8 py-4 border-t border-blue-100">
                                                <p className="text-xs font-bold text-blue-400 uppercase mb-1">Admin Feedback</p>
                                                <p className="text-sm text-blue-900 italic">"{req.adminNotes}"</p>
                                            </div>
                                        )}
                                    </Card>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </main>

            {/* Chat Modal */}
            <Modal
                isOpen={!!activeInquiryForChat}
                onClose={() => setActiveInquiryForChat(null)}
                title={activeInquiryForChat ? `Negotiation - Inquiry #${activeInquiryForChat.id}` : ''}
                maxWidth="2xl"
            >
                {activeInquiryForChat && (
                    <div className="p-4 bg-gray-50">
                        <div className="mb-4 flex items-center bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                            <div className="w-12 h-12 rounded-lg overflow-hidden mr-4">
                                <img
                                    src={imagePathService.getImageUrl(activeInquiryForChat.product?.imagePath || activeInquiryForChat.product?.imagePaths?.[0] || activeInquiryForChat.product?.image)}
                                    alt=""
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-900">{activeInquiryForChat.product?.name}</h4>
                                <p className="text-xs text-gray-500">Quantity: {activeInquiryForChat.quantity} units</p>
                            </div>
                        </div>
                        <ChatInterface bulkOrderId={activeInquiryForChat.id} />
                    </div>
                )}
            </Modal>

            {/* View Details Modal */}
            {activeInquiryForDetails && (
                <Modal
                    isOpen={!!activeInquiryForDetails}
                    onClose={() => setActiveInquiryForDetails(null)}
                    title="Quote Details"
                    maxWidth="2xl"
                >
                    <div className="p-6">
                        <div className="flex items-center space-x-4 mb-6">
                            <div className="w-20 h-20 bg-gray-100 rounded-xl overflow-hidden shadow-sm flex-shrink-0">
                                <img
                                    src={imagePathService.getImageUrl(activeInquiryForDetails.product?.imagePath || activeInquiryForDetails.product?.imagePaths?.[0] || activeInquiryForDetails.product?.image)}
                                    alt={activeInquiryForDetails.product?.name}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">{activeInquiryForDetails.product?.name}</h3>
                                <div className="text-sm text-gray-500">Inquiry #{activeInquiryForDetails.id}</div>
                            </div>
                        </div>

                        <div className="space-y-4 mb-8">
                            <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                                <span className="text-gray-600">Quantity</span>
                                <span className="font-bold">{activeInquiryForDetails.quantity} Units</span>
                            </div>
                            <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                                <span className="text-gray-600">Original Unit Price</span>
                                <span className="line-through text-gray-400">Rs. {activeInquiryForDetails.product?.price}</span>
                            </div>
                            <div className="flex justify-between p-3 bg-blue-50 border border-blue-100 rounded-lg">
                                <span className="text-blue-800 font-medium">Quoted Unit Price</span>
                                <span className="font-bold text-blue-900">Rs. {activeInquiryForDetails.quotedUnitPrice}</span>
                            </div>
                            <div className="flex justify-between p-3 bg-green-50 border border-green-100 rounded-lg">
                                <span className="text-green-800 font-medium">Total Savings</span>
                                <span className="font-bold text-green-900">Rs. {((activeInquiryForDetails.product?.price - activeInquiryForDetails.quotedUnitPrice) * activeInquiryForDetails.quantity).toFixed(0)}</span>
                            </div>
                        </div>

                        <div className="border-t pt-4">
                            <div className="flex justify-between text-xl font-bold mb-2">
                                <span>Total Amount</span>
                                <span>Rs. {(activeInquiryForDetails.quotedUnitPrice * activeInquiryForDetails.quantity).toFixed(2)}</span>
                            </div>
                            {activeInquiryForDetails.advancePaymentRequired > 0 && (
                                <div className="flex justify-between text-sm text-red-600 font-medium mb-6">
                                    <span>Advance Payment ({((activeInquiryForDetails.advancePaymentRequired / (activeInquiryForDetails.quotedUnitPrice * activeInquiryForDetails.quantity)) * 100).toFixed(0)}%)</span>
                                    <span>Rs. {activeInquiryForDetails.advancePaymentRequired?.toFixed(2)}</span>
                                </div>
                            )}

                            <Button
                                className="w-full py-3 text-lg"
                                onClick={() => handleProceedToCheckout(activeInquiryForDetails)}
                            >
                                Proceed to Checkout
                            </Button>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default BulkOrders;
