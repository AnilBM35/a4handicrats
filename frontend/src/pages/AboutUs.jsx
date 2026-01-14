import React from 'react';
import { Award, Heart, Shield, Users, Globe, Sparkles } from 'lucide-react';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';

const AboutUs = () => {
  const values = [
    {
      icon: <Heart className="w-8 h-8" />,
      title: 'Handcrafted with Love',
      description: 'Every product is made with passion and dedication by skilled artisans'
    },
    {
      icon: <Award className="w-8 h-8" />,
      title: 'Premium Quality',
      description: 'We use only the finest materials to ensure lasting beauty and durability'
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: 'Authentic Craftsmanship',
      description: 'Traditional techniques passed down through generations of artisans'
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: 'Community First',
      description: 'Supporting local artisans and preserving cultural heritage'
    },
    {
      icon: <Globe className="w-8 h-8" />,
      title: 'Sustainable Practice',
      description: 'Eco-friendly materials and processes that respect our planet'
    },
    {
      icon: <Sparkles className="w-8 h-8" />,
      title: 'Unique Designs',
      description: 'Each piece is one-of-a-kind, bringing character to your collection'
    }
  ];

  const stats = [
    { number: '500+', label: 'Products Created' },
    { number: '10+', label: 'Years of Experience' },
    { number: '50+', label: 'Master Artisans' },
    { number: '98%', label: 'Customer Satisfaction' }
  ];

  const team = [
    {
      name: 'Prachanda',
      role: 'Founder & Master Craftsman',
      image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Prachanda&backgroundColor=b6e3f4&gender=male&hair=short01,short02,short03&facialHair=medium,light&top=shortHair',
      bio: '25 years of experience in traditional handicrafts'
    },
    {
      name: 'KP Oli',
      role: 'Design Director',
      image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=KPOli&backgroundColor=c0aede&gender=male&hair=short04,short05&facialHair=medium&top=shortHair',
      bio: 'Award-winning designer blending tradition with modernity'
    },
    {
      name: 'Deuba',
      role: 'Quality Assurance Lead',
      image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Deuba&backgroundColor=ffd5dc&gender=male&hair=short06,short07&facialHair=light&top=shortHair',
      bio: 'Ensuring every piece meets our high standards'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Hero Section */}
      <section className="relative py-24 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 left-10 w-72 h-72 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-300 rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-5xl lg:text-7xl font-bold mb-6 leading-tight">
              A4 Handicraft
            </h1>
            <p className="text-2xl lg:text-3xl mb-8 text-blue-100 font-light">
              Crafting Excellence, One Piece at a Time
            </p>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto leading-relaxed">
              We bring together traditional craftsmanship and contemporary design to create 
              unique, handmade products that tell a story
            </p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-5xl lg:text-6xl font-bold text-blue-600 mb-2">
                  {stat.number}
                </div>
                <div className="text-gray-600 text-lg">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Story Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <Badge variant="primary" className="mb-4">Our Story</Badge>
              <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
                Where Tradition Meets Innovation
              </h2>
              <div className="space-y-4 text-gray-600 text-lg leading-relaxed">
                <p>
                  Founded in 2014, A4 Handicraft began with a simple vision: to preserve and 
                  celebrate the rich heritage of traditional handicrafts while making them accessible 
                  to the modern world.
                </p>
                <p>
                  What started as a small workshop with just three artisans has grown into a 
                  thriving community of over 50 master craftspeople, each bringing their unique 
                  skills and passion to every piece they create.
                </p>
                <p>
                  We work exclusively with natural, sustainable materials like silk, hemp, and 
                  cotton, ensuring that our products are not only beautiful but also kind to 
                  the environment. Each item is handcrafted with meticulous attention to detail, 
                  making it truly one-of-a-kind.
                </p>
                <p>
                  Today, we're proud to serve customers worldwide, sharing the beauty of 
                  traditional craftsmanship and supporting the livelihoods of talented artisans 
                  in our community.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <img 
                src="https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=400" 
                alt="Artisan at work"
                className="rounded-lg shadow-xl w-full h-64 object-cover"
              />
              <img 
                src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=400" 
                alt="Crafting process"
                className="rounded-lg shadow-xl w-full h-64 object-cover mt-8"
              />
              <img 
                src="https://images.unsplash.com/photo-1556910110-daef9e0eb8c0?auto=format&fit=crop&w=400" 
                alt="Finished products"
                className="rounded-lg shadow-xl w-full h-64 object-cover"
              />
              <img 
                src="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=400" 
                alt="Team collaboration"
                className="rounded-lg shadow-xl w-full h-64 object-cover mt-8"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Our Values Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge variant="primary" className="mb-4">Our Values</Badge>
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              What We Stand For
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              These core values guide everything we do, from sourcing materials to delivering 
              the final product
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {values.map((value, index) => (
              <Card key={index} className="text-center hover:shadow-xl transition-shadow duration-300 p-[15px]">
                <div className="flex justify-center mb-4">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                    {value.icon}
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">
                  {value.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {value.description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge variant="primary" className="mb-4">Meet the Team</Badge>
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              The People Behind A4 Handicraft
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our passionate team of experts dedicated to bringing you the finest handicrafts
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {team.map((member, index) => (
              <Card key={index} className="text-center hover:shadow-xl transition-shadow duration-300 p-[15px]">
                <img 
                  src={member.image} 
                  alt={member.name}
                  className="w-32 h-32 rounded-full mx-auto mb-4 object-cover border-4 border-blue-100"
                />
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {member.name}
                </h3>
                <Badge variant="secondary" className="mb-4">
                  {member.role}
                </Badge>
                <p className="text-gray-600">
                  {member.bio}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl lg:text-5xl font-bold mb-6">
            Join Our Story
          </h2>
          <p className="text-xl mb-8 text-blue-100">
            Experience the beauty of authentic handicrafts. Browse our collection today.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/products">
              <button className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-blue-50 transition-colors duration-200 shadow-xl">
                Shop Now
              </button>
            </a>
            <a href="/contact">
              <button className="bg-blue-700 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-blue-800 transition-colors duration-200 border-2 border-white">
                Contact Us
              </button>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutUs;
