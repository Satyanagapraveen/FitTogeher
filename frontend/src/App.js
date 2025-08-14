import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Users, Trophy, Target, Heart, Calendar, MapPin, Star, ArrowRight, CheckCircle, TrendingUp, Shield, Activity } from 'lucide-react';
import { Button } from './components/ui/button';
import { Card, CardContent } from './components/ui/card';
import { Badge } from './components/ui/badge';
import './App.css';

function App() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const carouselSlides = [
    {
      title: "Kids' Fun Challenges",
      subtitle: "Playful fitness for growing minds and bodies",
      description: "Dance workouts, playground adventures, sports games, and active learning activities designed to make movement fun and engaging for children.",
      image: "https://images.pexels.com/photos/7201565/pexels-photo-7201565.jpeg",
      ageGroup: "Ages 5-12",
      activities: ["Dance Parties", "Active Games", "Sports Basics", "Playground Fun"]
    },
    {
      title: "Young Adult Power",
      subtitle: "High-energy challenges for busy lifestyles",
      description: "HIIT workouts, running challenges, strength training, and wellness routines that fit into demanding schedules while building lifelong habits.",
      image: "https://images.unsplash.com/photo-1517130038641-a774d04afb3c",
      ageGroup: "Ages 18-35",
      activities: ["HIIT Workouts", "Running Clubs", "Strength Training", "Yoga Sessions"]
    },
    {
      title: "Family Wellness Together",
      subtitle: "Bonding through shared fitness goals",
      description: "Family step challenges, weekend hiking adventures, home workout sessions, and outdoor activities that bring everyone together for health and fun.",
      image: "https://images.pexels.com/photos/7220529/pexels-photo-7220529.jpeg",
      ageGroup: "All Family",
      activities: ["Family Walks", "Bike Rides", "Home Workouts", "Weekend Adventures"]
    },
    {
      title: "Active Aging Excellence",
      subtitle: "Gentle, effective fitness for golden years",
      description: "Chair yoga, water aerobics, balance training, and social walking groups designed to maintain strength, flexibility, and independence.",
      image: "https://images.unsplash.com/photo-1743358899830-9559031fe95c",
      ageGroup: "Ages 55+",
      activities: ["Chair Yoga", "Water Aerobics", "Balance Training", "Walking Groups"]
    }
  ];

  const features = [
    {
      icon: <Target className="w-6 h-6" />,
      title: "Personalized Challenges",
      description: "Custom fitness goals tailored to your age, fitness level, and lifestyle preferences"
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: "Track Your Progress",
      description: "Monitor steps, workouts, hydration, sleep, and celebrate every milestone achieved"
    },
    {
      icon: <Trophy className="w-6 h-6" />,
      title: "Earn Rewards & Badges",
      description: "Unlock achievements, collect digital badges, and get motivated to reach new heights"
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "Community Connection",
      description: "Join local groups, compete in leaderboards, or collaborate in team challenges"
    },
    {
      icon: <Heart className="w-6 h-6" />,
      title: "Health Insights",
      description: "Expert tips from trainers, doctors, and nutritionists based on your age group"
    },
    {
      icon: <MapPin className="w-6 h-6" />,
      title: "Local Events",
      description: "Discover yoga camps, walking clubs, cycling rallies, and community fitness events nearby"
    }
  ];

  const ageGroups = [
    {
      name: "Kids & Teens",
      range: "Ages 5-17",
      image: "https://images.unsplash.com/photo-1751235600651-94bbbeb29567",
      challenges: ["Daily Active Play", "Sports Fundamentals", "Dance Challenges", "Family Fun Activities"],
      color: "from-orange-400 to-pink-400"
    },
    {
      name: "Young Adults",
      range: "Ages 18-35",
      image: "https://images.unsplash.com/photo-1524594152303-9fd13543fe6e",
      challenges: ["Strength Building", "Cardio Blast", "Flexibility Focus", "Mental Wellness"],
      color: "from-blue-400 to-cyan-400"
    },
    {
      name: "Active Adults",
      range: "Ages 36-54",
      image: "https://images.unsplash.com/photo-1596673325912-423fb1425a5e",
      challenges: ["Work-Life Balance", "Family Fitness", "Stress Relief", "Endurance Building"],
      color: "from-green-400 to-emerald-400"
    },
    {
      name: "Golden Years",
      range: "Ages 55+",
      image: "https://images.unsplash.com/photo-1743358899830-9559031fe95c",
      challenges: ["Gentle Movement", "Balance & Stability", "Social Wellness", "Mobility Maintenance"],
      color: "from-purple-400 to-indigo-400"
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % carouselSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % carouselSlides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + carouselSlides.length) % carouselSlides.length);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-200/50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-blue-500 rounded-xl flex items-center justify-center">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">FitTogether</h1>
                <p className="text-xs text-gray-600">Fitness for Everyone</p>
              </div>
            </div>
            
            <div className="hidden md:flex items-center space-x-8">
              <a href="#home" className="text-gray-700 hover:text-emerald-600 font-medium transition-colors">Home</a>
              <a href="#challenges" className="text-gray-700 hover:text-emerald-600 font-medium transition-colors">Challenges</a>
              <a href="#features" className="text-gray-700 hover:text-emerald-600 font-medium transition-colors">Features</a>
              <a href="#about" className="text-gray-700 hover:text-emerald-600 font-medium transition-colors">About Us</a>
              <a href="#contact" className="text-gray-700 hover:text-emerald-600 font-medium transition-colors">Contact</a>
            </div>

            <div className="flex items-center space-x-3">
              <Button variant="outline" className="text-emerald-600 border-emerald-200 hover:bg-emerald-50">
                Login
              </Button>
              <Button className="bg-gradient-to-r from-emerald-500 to-blue-500 hover:from-emerald-600 hover:to-blue-600 text-white">
                Join Now
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1607962837359-5e7e89f86776" 
            alt="Multi-generational fitness community"
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/20 to-blue-500/20"></div>
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="space-y-8">
            <Badge className="bg-white/90 text-emerald-700 border-emerald-200 px-4 py-2 text-sm font-medium">
              🌟 Launching the Future of Inclusive Fitness
            </Badge>
            
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-gray-900 leading-tight">
              Get Fit <span className="bg-gradient-to-r from-emerald-600 to-blue-600 bg-clip-text text-transparent">Together</span>
              <br />
              Challenges for Every Age, Every Lifestyle!
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-700 max-w-4xl mx-auto leading-relaxed">
              From school kids to senior citizens – join fun, personalized challenges and make fitness a shared journey. 
              <span className="font-semibold text-emerald-700"> One platform. Every age. Every step counts.</span>
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
              <Button size="lg" className="bg-gradient-to-r from-emerald-500 to-blue-500 hover:from-emerald-600 hover:to-blue-600 text-white px-8 py-4 text-lg font-semibold rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
                Start Your Challenge <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button size="lg" variant="outline" className="border-2 border-emerald-500 text-emerald-700 hover:bg-emerald-50 px-8 py-4 text-lg font-semibold rounded-full">
                Explore Challenges
              </Button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-12 max-w-2xl mx-auto">
              {["Kids & Teens", "Young Adults", "Active Parents", "Golden Years"].map((group, index) => (
                <div key={index} className="bg-white/80 backdrop-blur-sm rounded-lg p-3 text-center shadow-sm">
                  <div className="text-2xl font-bold text-emerald-600">{index === 0 ? "5-17" : index === 1 ? "18-35" : index === 2 ? "36-54" : "55+"}</div>
                  <div className="text-sm text-gray-600 font-medium">{group}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Carousel Section */}
      <section id="challenges" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Challenges Designed for <span className="bg-gradient-to-r from-emerald-600 to-blue-600 bg-clip-text text-transparent">Every Generation</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Discover age-appropriate fitness challenges that grow with you and your family, from playful activities for kids to gentle exercises for seniors.
            </p>
          </div>

          <div className="relative max-w-6xl mx-auto">
            <div className="overflow-hidden rounded-2xl shadow-2xl">
              <div className="relative h-96 md:h-[500px]">
                {carouselSlides.map((slide, index) => (
                  <div
                    key={index}
                    className={`absolute inset-0 transition-all duration-500 ease-in-out ${
                      index === currentSlide ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-full'
                    }`}
                  >
                    <div className="relative h-full">
                      <img 
                        src={slide.image} 
                        alt={slide.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-black/20"></div>
                      
                      <div className="absolute inset-0 flex items-center">
                        <div className="max-w-2xl mx-auto px-8 text-white">
                          <Badge className="bg-white/20 text-white border-white/30 mb-4">
                            {slide.ageGroup}
                          </Badge>
                          <h3 className="text-3xl md:text-5xl font-bold mb-4">{slide.title}</h3>
                          <p className="text-xl md:text-2xl font-medium mb-6">{slide.subtitle}</p>
                          <p className="text-lg opacity-90 mb-8 leading-relaxed">{slide.description}</p>
                          
                          <div className="flex flex-wrap gap-2 mb-8">
                            {slide.activities.map((activity, actIndex) => (
                              <Badge key={actIndex} className="bg-white/20 text-white border-white/30">
                                {activity}
                              </Badge>
                            ))}
                          </div>
                          
                          <Button className="bg-white text-gray-900 hover:bg-gray-100 font-semibold px-6 py-3 rounded-full">
                            Join This Challenge <ArrowRight className="ml-2 w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Navigation Buttons */}
            <Button
              onClick={prevSlide}
              className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/90 text-gray-900 hover:bg-white rounded-full p-3 shadow-lg z-10"
            >
              <ChevronLeft className="w-6 h-6" />
            </Button>
            <Button
              onClick={nextSlide}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/90 text-gray-900 hover:bg-white rounded-full p-3 shadow-lg z-10"
            >
              <ChevronRight className="w-6 h-6" />
            </Button>

            {/* Slide Indicators */}
            <div className="flex justify-center mt-8 space-x-2">
              {carouselSlides.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    index === currentSlide ? 'bg-emerald-500 w-8' : 'bg-gray-300'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Everything You Need to <span className="bg-gradient-to-r from-emerald-600 to-blue-600 bg-clip-text text-transparent">Stay Active</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Comprehensive tools and features designed to support your fitness journey, no matter your age or fitness level.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="group hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                <CardContent className="p-8">
                  <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-blue-500 rounded-xl flex items-center justify-center text-white mb-6 group-hover:scale-110 transition-transform duration-300">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">{feature.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Age Groups Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Fitness for <span className="bg-gradient-to-r from-emerald-600 to-blue-600 bg-clip-text text-transparent">Every Life Stage</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              From childhood play to golden years wellness, discover challenges perfectly tailored to your life stage and fitness goals.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {ageGroups.map((group, index) => (
              <Card key={index} className="overflow-hidden group hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 bg-white border-0 shadow-lg">
                <div className="relative h-48 overflow-hidden">
                  <img 
                    src={group.image} 
                    alt={group.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className={`absolute inset-0 bg-gradient-to-t ${group.color} opacity-80`}></div>
                  <div className="absolute top-4 left-4">
                    <Badge className="bg-white text-gray-900 font-semibold">
                      {group.range}
                    </Badge>
                  </div>
                </div>
                
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">{group.name}</h3>
                  <div className="space-y-2">
                    {group.challenges.map((challenge, challengeIndex) => (
                      <div key={challengeIndex} className="flex items-center text-sm text-gray-600">
                        <CheckCircle className="w-4 h-4 text-emerald-500 mr-2 flex-shrink-0" />
                        {challenge}
                      </div>
                    ))}
                  </div>
                  <Button className="w-full mt-6 bg-gradient-to-r from-emerald-500 to-blue-500 hover:from-emerald-600 hover:to-blue-600 text-white">
                    Explore Challenges
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 bg-gradient-to-br from-emerald-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1607962837359-5e7e89f86776" 
                alt="Diverse fitness community"
                className="rounded-2xl shadow-2xl"
              />
              <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-gradient-to-br from-emerald-500 to-blue-500 rounded-2xl flex items-center justify-center">
                <Heart className="w-12 h-12 text-white" />
              </div>
            </div>
            
            <div className="space-y-8">
              <div>
                <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 mb-4">
                  Our Story
                </Badge>
                <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
                  From Student Project to <span className="bg-gradient-to-r from-emerald-600 to-blue-600 bg-clip-text text-transparent">Global Movement</span>
                </h2>
              </div>
              
              <p className="text-lg text-gray-600 leading-relaxed">
                FitTogether began as a student project with a simple but powerful vision: fitness shouldn't be limited by age, ability, or circumstances. We noticed that most fitness platforms targeted specific demographics, leaving entire communities behind.
              </p>
              
              <p className="text-lg text-gray-600 leading-relaxed">
                Today, FitTogether has evolved into a comprehensive wellness platform that brings families together, motivates individuals across all life stages, and creates lasting healthy habits through community support and age-appropriate challenges.
              </p>

              <div className="grid grid-cols-2 gap-6">
                <div className="text-center p-4 bg-white/60 rounded-xl backdrop-blur-sm">
                  <div className="text-3xl font-bold text-emerald-600 mb-2">50K+</div>
                  <div className="text-sm text-gray-600">Active Members</div>
                </div>
                <div className="text-center p-4 bg-white/60 rounded-xl backdrop-blur-sm">
                  <div className="text-3xl font-bold text-blue-600 mb-2">100+</div>
                  <div className="text-sm text-gray-600">Challenge Types</div>
                </div>
              </div>

              <Button className="bg-gradient-to-r from-emerald-500 to-blue-500 hover:from-emerald-600 hover:to-blue-600 text-white px-8 py-3 rounded-full font-semibold">
                Join Our Community
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-emerald-600 to-blue-600 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-6xl font-bold text-white mb-6">
            One Platform. Every Age. <br />Every Step Counts.
          </h2>
          <p className="text-xl md:text-2xl text-white/90 mb-12 max-w-2xl mx-auto">
            Join thousands of families, individuals, and communities who are making fitness a shared journey. Start your challenge today!
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" className="bg-white text-emerald-600 hover:bg-gray-100 px-10 py-4 text-lg font-bold rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
              Join the FitTogether Community
            </Button>
            <Button size="lg" variant="outline" className="border-2 border-white text-white hover:bg-white hover:text-emerald-600 px-8 py-4 text-lg font-semibold rounded-full">
              Learn More
            </Button>
          </div>

          <div className="mt-12 flex items-center justify-center space-x-8 text-white/80">
            <div className="flex items-center">
              <Shield className="w-5 h-5 mr-2" />
              <span className="text-sm">Secure & Private</span>
            </div>
            <div className="flex items-center">
              <Users className="w-5 h-5 mr-2" />
              <span className="text-sm">Community Focused</span>
            </div>
            <div className="flex items-center">
              <Star className="w-5 h-5 mr-2" />
              <span className="text-sm">Expert Approved</span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-blue-500 rounded-xl flex items-center justify-center">
                  <Activity className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold">FitTogether</h1>
                  <p className="text-sm text-gray-400">Fitness for Everyone</p>
                </div>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed">
                Where wellness is for everyone. Join our community and make fitness a shared journey across all ages and abilities.
              </p>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#about" className="hover:text-white transition-colors">About Us</a></li>
                <li><a href="#challenges" className="hover:text-white transition-colors">Challenges</a></li>
                <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#contact" className="hover:text-white transition-colors">Contact</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Community Guidelines</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Connect With Us</h3>
              <div className="flex space-x-4">
                <div className="w-8 h-8 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-emerald-600 transition-colors cursor-pointer">
                  <span className="text-xs">f</span>
                </div>
                <div className="w-8 h-8 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-emerald-600 transition-colors cursor-pointer">
                  <span className="text-xs">t</span>
                </div>
                <div className="w-8 h-8 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-emerald-600 transition-colors cursor-pointer">
                  <span className="text-xs">i</span>
                </div>
              </div>
              <p className="text-gray-400 text-xs mt-4">
                Follow us for daily motivation, tips, and community highlights!
              </p>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-12 pt-8 text-center">
            <p className="text-gray-400 text-sm">
              © 2025 FitTogether. All rights reserved. • Where Wellness is for Everyone
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;