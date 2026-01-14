import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import { apiService } from '../api/apiService';

const Categories = () => {
  const [categoryCounts, setCategoryCounts] = useState({});
  const [loading, setLoading] = useState(true);

  const categoriesConfig = [
    {
      id: 'silk',
      name: 'Silk Products',
      icon: '🧵',
      description: 'Premium silk handicrafts with elegant finish and luxurious feel',
      image: 'https://images.unsplash.com/photo-1617316580945-cda24c7abea5?auto=format&fit=crop&w=600',
      color: 'from-purple-500 to-pink-500'
    },
    {
      id: 'hemp',
      name: 'Hemp Products',
      icon: '🌿',
      description: 'Eco-friendly and sustainable hemp crafts with natural texture',
      image: 'https://images.unsplash.com/photo-1544441892-794166f1e3be?auto=format&fit=crop&w=600',
      color: 'from-blue-500 to-indigo-500'
    },
    {
      id: 'cotton',
      name: 'Cotton Products',
      icon: '☁️',
      description: 'Soft and comfortable cotton handicrafts for everyday use',
      image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=600',
      color: 'from-blue-500 to-indigo-500'
    },
    {
      id: 'mixed',
      name: 'Mixed Materials',
      icon: '✨',
      description: 'Unique blends combining multiple materials for special designs',
      image: 'https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=600',
      color: 'from-orange-500 to-red-500'
    }
  ];

  useEffect(() => {
    const fetchProductCounts = async () => {
      try {
        setLoading(true);
        const response = await apiService.getAllProducts();
        const items = Array.isArray(response?.data?.data)
          ? response.data.data
          : Array.isArray(response)
          ? response
          : [];

        // Count products by category
        const counts = {};
        items.forEach(item => {
          const category = item.category || 'mixed';
          counts[category] = (counts[category] || 0) + 1;
        });

        setCategoryCounts(counts);
      } catch (err) {
        console.error('Error fetching product counts:', err);
        // Set default counts on error
        setCategoryCounts({ silk: 0, hemp: 0, cotton: 0, mixed: 0 });
      } finally {
        setLoading(false);
      }
    };

    fetchProductCounts();
  }, []);

  const categories = categoriesConfig.map(cat => ({
    ...cat,
    itemCount: categoryCounts[cat.id] || 0
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Hero Section */}
      <section className="py-16 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl lg:text-6xl font-bold mb-6">
              Product Categories
            </h1>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto">
              Discover our diverse range of handcrafted products, each made with premium materials 
              and traditional craftsmanship techniques
            </p>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {categories.map((category) => (
              <Link
                key={category.id}
                to={`/products?category=${category.id}`}
                className="group"
              >
                <Card className="overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
                  <div className="relative h-64 overflow-hidden">
                    <img 
                      src={category.image} 
                      alt={category.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className={`absolute inset-0 bg-gradient-to-t ${category.color} opacity-60 group-hover:opacity-70 transition-opacity`}></div>
                    <div className="absolute top-4 left-4">
                      <div className="text-6xl">{category.icon}</div>
                    </div>
                    <div className="absolute bottom-4 left-4 right-4">
                      <Badge variant="secondary" className="bg-white/90 text-gray-900">
                        {category.itemCount} Products
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="p-6">
                    <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">
                      {category.name}
                    </h3>
                    <p className="text-gray-600 mb-4 leading-relaxed">
                      {category.description}
                    </p>
                    <div className="flex items-center text-blue-600 font-semibold group-hover:gap-3 gap-2 transition-all">
                      Browse Collection
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Our Materials Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Why Our Materials Matter</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Each material is carefully selected for its unique properties and benefits
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-4xl">🧵</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Premium Silk</h3>
              <p className="text-gray-600">Luxurious, smooth, and naturally elegant with superior durability</p>
            </div>

            <div className="text-center">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-4xl">🌿</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Natural Hemp</h3>
              <p className="text-gray-600">Eco-friendly, strong, and sustainable with organic texture</p>
            </div>

            <div className="text-center">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-4xl">☁️</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Soft Cotton</h3>
              <p className="text-gray-600">Breathable, comfortable, and perfect for everyday use</p>
            </div>

            <div className="text-center">
              <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-4xl">✨</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Mixed Blend</h3>
              <p className="text-gray-600">Combines best qualities for unique, special designs</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl lg:text-5xl font-bold mb-6">
            Can't Decide? Browse All Products
          </h2>
          <p className="text-xl mb-8 text-blue-100">
            Explore our complete collection and find the perfect handicraft for you
          </p>
          <Link to="/products">
            <button className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-blue-50 transition-colors duration-200 shadow-xl hover:shadow-2xl transform hover:-translate-y-1">
              View All Products
              <ArrowRight className="inline-block ml-2 w-5 h-5" />
            </button>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Categories;
