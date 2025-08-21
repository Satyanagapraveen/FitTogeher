import React, { useState, useEffect } from 'react';
import { 
  ChevronLeft, ChevronRight, Users, Trophy, Target, Heart, Calendar, MapPin, Star, ArrowRight, 
  CheckCircle, TrendingUp, Shield, Activity, User, Lock, Eye, EyeOff, Plus, LogOut, 
  BarChart3, AlertTriangle, Clock, Award, Dumbbell, Timer, Play, Trash2, Search
} from 'lucide-react';
import { Button } from './components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card';
import { Badge } from './components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './components/ui/dialog';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { Textarea } from './components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Progress } from './components/ui/progress';
import { Alert, AlertDescription } from './components/ui/alert';
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./components/ui/table";
import './App.css';

// Add this to disable WebSocket connection attempts
window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = { isDisabled: true };

const ageGroupChallenges = {
  kids: [
    {
      challenge_id: "kids-1",
      name: "Jump Rope Jam",
      description: "Jump rope for 10 minutes every day for a week.",
      goal_type: "minutes",
      target_value: 10,
      duration_days: 7,
      age_groups: ["kids"],
      difficulty_level: "easy",
      participants_count: 12,
      is_joined: false,
    },
    {
      challenge_id: "kids-2",
      name: "Playground Explorer",
      description: "Try 3 new playground activities this week.",
      goal_type: "activities",
      target_value: 3,
      duration_days: 7,
      age_groups: ["kids"],
      difficulty_level: "easy",
      participants_count: 8,
      is_joined: false,
    },
  ],
  youth: [
    {
      challenge_id: "youth-1",
      name: "Teen HIIT Sprint",
      description: "Complete a 15-minute HIIT workout 3 times this week.",
      goal_type: "workouts",
      target_value: 3,
      duration_days: 7,
      age_groups: ["youth"],
      difficulty_level: "medium",
      participants_count: 14,
      is_joined: false,
    },
    {
      challenge_id: "youth-2",
      name: "Steps to Success",
      description: "Walk 8,000 steps daily for 10 days.",
      goal_type: "steps",
      target_value: 8000,
      duration_days: 10,
      age_groups: ["youth"],
      difficulty_level: "medium",
      participants_count: 10,
      is_joined: false,
    },
  ],
  adults: [
    {
      challenge_id: "adults-1",
      name: "Morning Run Streak",
      description: "Run or jog every morning for 2 weeks.",
      goal_type: "workouts",
      target_value: 14,
      duration_days: 14,
      age_groups: ["adults"],
      difficulty_level: "medium",
      participants_count: 20,
      is_joined: false,
    },
    {
      challenge_id: "adults-2",
      name: "Strength Builder",
      description: "Complete 5 strength training sessions in 10 days.",
      goal_type: "workouts",
      target_value: 5,
      duration_days: 10,
      age_groups: ["adults"],
      difficulty_level: "hard",
      participants_count: 15,
      is_joined: false,
    },
  ],
  seniors: [
    {
      challenge_id: "seniors-1",
      name: "Gentle Yoga Week",
      description: "Do 20 minutes of chair yoga daily for a week.",
      goal_type: "minutes",
      target_value: 20,
      duration_days: 7,
      age_groups: ["seniors"],
      difficulty_level: "easy",
      participants_count: 9,
      is_joined: false,
    },
    {
      challenge_id: "seniors-2",
      name: "Walking Group",
      description: "Join a group walk 3 times this week.",
      goal_type: "workouts",
      target_value: 3,
      duration_days: 7,
      age_groups: ["seniors"],
      difficulty_level: "easy",
      participants_count: 7,
      is_joined: false,
    },
  ],
};

function App() {
  // State management
  const [currentSlide, setCurrentSlide] = useState(0);
  const [user, setUser] = useState(null);
  const [authDialog, setAuthDialog] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [challenges, setChallenges] = useState([]);
  const [userChallenges, setUserChallenges] = useState([]);
  const [dashboardData, setDashboardData] = useState(null);
  const [healthWarnings, setHealthWarnings] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentView, setCurrentView] = useState('landing');
  const [ageGroups, setAgeGroups] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [progressByChallenge, setProgressByChallenge] = useState({});
  const [currentChallenge, setCurrentChallenge] = useState(null); // Add this to your existing state declarations

  // Form states
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState({
    email: '', password: '', full_name: '', age_group: '', fitness_level: ''
  });
  const [challengeForm, setChallengeForm] = useState({
    name: '', description: '', goal_type: 'steps', target_value: '', 
    duration_days: '', age_groups: [], difficulty_level: 'medium'
  });
  const [progressForm, setProgressForm] = useState({
    challenge_id: '', value: '', notes: ''
  });

  const API_BASE = process.env.REACT_APP_BACKEND_URL || "http://localhost:8001";

  // Carousel data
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

  // Static leaderboard data
  const staticLeaderboard = [
    { rank: 1, name: "Sarah Johnson", points: 2500, challenges_completed: 15, age_group: "adults", badges: ["Elite", "Consistent"] },
    { rank: 2, name: "Mike Smith", points: 2300, challenges_completed: 14, age_group: "adults", badges: ["Warrior"] },
    { rank: 3, name: "Emma Davis", points: 2100, challenges_completed: 12, age_group: "youth", badges: ["Rising Star"] },
    { rank: 4, name: "James Wilson", points: 2000, challenges_completed: 11, age_group: "seniors", badges: ["Dedicated"] },
    { rank: 5, name: "Lisa Chen", points: 1900, challenges_completed: 10, age_group: "adults", badges: ["Consistent"] },
    // Add more static entries as needed
  ];

  // Utility functions
  const getAuthToken = () => localStorage.getItem('auth_token');
  
  const makeApiCall = async (endpoint, options = {}) => {
    try {
      const token = getAuthToken();
      const headers = { 
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` })
      };
      
      const url = `${API_BASE}/api/${endpoint}`;
      console.log(`Making API call to: ${url}`);
      
      const response = await fetch(url, {
        headers,
        ...options
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.detail || 
          errorData.message || 
          `Request failed with status ${response.status}`
        );
      }
      
      return await response.json();
    } catch (error) {
      console.error('API Error:', {
        endpoint,
        error: error.message,
        stack: error.stack
      });
      throw error;
    }
  };

  // Auth functions
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await makeApiCall('auth/login', {
        method: 'POST',
        body: JSON.stringify(loginForm)
      });
      
      localStorage.setItem('auth_token', response.access_token);
      await loadUserData();
      setAuthDialog(false);
      setCurrentView('dashboard');
    } catch (error) {
      alert('Login failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    if (!registerForm.email || !registerForm.password || !registerForm.full_name) {
      alert('Please fill all required fields');
      setLoading(false);
      return;
    }

    try {
      const response = await makeApiCall('auth/register', {
        method: 'POST',
        body: JSON.stringify({
          email: registerForm.email,
          password: registerForm.password,
          full_name: registerForm.full_name,
          age_group: registerForm.age_group || 'adults',
          fitness_level: registerForm.fitness_level || 'beginner'
        })
      });
      
      localStorage.setItem('auth_token', response.access_token);
      await loadUserData();
      setAuthDialog(false);
      setCurrentView('dashboard');
    } catch (error) {
      console.error('Registration failed:', error);
      if (error.message.includes('bcrypt')) {
        alert('Registration is currently unavailable. Please try again later.');
      } else if (error.message.includes('Email already registered')) {
        alert('This email is already registered. Please use a different email.');
      } else {
        alert('Registration failed. Please check your information and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    setUser(null);
    setCurrentView('landing');
  };

  // Data loading functions
  const loadAgeGroups = async () => {
    try {
      const response = await makeApiCall('age-groups');
      setAgeGroups(response.age_groups);
    } catch (error) {
      console.error('Failed to load age groups:', error);
    }
  };

  const loadUserData = async () => {
    try {
      const userData = await makeApiCall('auth/me');
      setUser(userData);
      
      const dashboardData = await makeApiCall(`dashboard/${userData.user_id}`);
      setDashboardData(dashboardData);
      
      const challengesData = await makeApiCall('challenges');
      setChallenges(challengesData);
      
      const userChallengesData = await makeApiCall('challenges/my');
      setUserChallenges(userChallengesData);
      
      const warningsData = await makeApiCall('warnings/check', { method: 'POST' });
      setHealthWarnings(warningsData);

      const group = userData.age_group || "adults";
      setChallenges(ageGroupChallenges[group] || []);

      await loadAgeGroups();
      
      // Load progress data
      await loadUserProgress();
    } catch (error) {
      console.error('Failed to load user data:', error);
    }
  };

  const loadUserProgress = async () => {
    try {
      const progressLogs = await makeApiCall('progress/my');
      // Group and sum progress by challenge_id
      const progressMap = {};
      progressLogs.forEach(log => {
        if (!progressMap[log.challenge_id]) progressMap[log.challenge_id] = 0;
        progressMap[log.challenge_id] += log.value;
      });
      setProgressByChallenge(progressMap);
    } catch (error) {
      console.error('Failed to load progress logs:', error);
    }
  };

  // Challenge functions
  const handleJoinChallenge = async (challengeId) => {
    // Find the joined challenge in the challenges list
    const joinedChallenge = challenges.find(c => c.challenge_id === challengeId);
    if (!joinedChallenge) {
      alert('Challenge not found.');
      return;
    }

    try {
      // For static challenges, create in backend first
      if (joinedChallenge.challenge_id.startsWith('kids-') ||
          joinedChallenge.challenge_id.startsWith('youth-') ||
          joinedChallenge.challenge_id.startsWith('adults-') ||
          joinedChallenge.challenge_id.startsWith('seniors-')) {
        
        try {
          // Create in backend if it doesn't exist
          await makeApiCall('challenges', {
            method: 'POST',
            body: JSON.stringify({
              challenge_id: joinedChallenge.challenge_id,
              name: joinedChallenge.name,
              description: joinedChallenge.description,
              goal_type: joinedChallenge.goal_type,
              target_value: joinedChallenge.target_value,
              duration_days: joinedChallenge.duration_days,
              age_groups: joinedChallenge.age_groups,
              difficulty_level: joinedChallenge.difficulty_level
            })
          });
        } catch (error) {
          // Ignore if challenge already exists
          console.log("Challenge may already exist:", error);
        }
      }

      // Join the challenge in backend
      await makeApiCall(`challenges/${challengeId}/join`, { method: 'POST' });
      
      // Update frontend state
      const updatedChallenge = { ...joinedChallenge, is_joined: true };
      setUserChallenges(prev => 
        prev.some(c => c.challenge_id === challengeId) 
          ? prev 
          : [...prev, updatedChallenge]
      );
      
      setChallenges(prev => prev.map(c =>
        c.challenge_id === challengeId ? { ...c, is_joined: true } : c
      ));
      
      alert('Successfully joined challenge!');
      
    } catch (error) {
      alert('Failed to join challenge: ' + error.message);
    }
  };

  const handleDeleteChallenge = async (challengeId) => {
    if (window.confirm('Are you sure you want to delete this challenge?')) {
      try {
        await makeApiCall(`challenges/${challengeId}`, { method: 'DELETE' });
        await loadUserData();
        alert('Challenge deleted successfully');
      } catch (error) {
        alert('Failed to delete challenge: ' + error.message);
      }
    }
  };

  const handleCreateChallenge = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      if (!challengeForm.name || !challengeForm.description || 
          !challengeForm.target_value || !challengeForm.duration_days) {
        alert('Please fill all required fields');
        return;
      }

      const response = await makeApiCall('challenges', {
        method: 'POST',
        body: JSON.stringify({
          ...challengeForm,
          target_value: Number(challengeForm.target_value),
          duration_days: Number(challengeForm.duration_days),
          age_groups: challengeForm.age_groups.length > 0 
            ? challengeForm.age_groups 
            : ['adults']
        })
      });
      
      await loadUserData();
      setChallengeForm({
        name: '', description: '', goal_type: 'steps', 
        target_value: '', duration_days: '', 
        age_groups: [], difficulty_level: 'medium'
      });
      alert('Challenge created successfully!');
    } catch (error) {
      console.error('Create challenge error:', error);
      alert(`Failed to create challenge: ${error.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleLogProgress = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await makeApiCall('progress', {
        method: 'POST',
        body: JSON.stringify({
          ...progressForm,
          value: parseFloat(progressForm.value)
        })
      });
      
      await loadUserData();
      await loadUserProgress();
      setProgressForm({ challenge_id: '', value: '', notes: '' });
      alert('Progress logged successfully!');
    } catch (error) {
      alert('Failed to log progress: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Carousel effects
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % carouselSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  // Load user data on mount if token exists
  useEffect(() => {
    const token = getAuthToken();
    if (token) {
      loadUserData();
      setCurrentView('dashboard');
    }
  }, []);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % carouselSlides.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + carouselSlides.length) % carouselSlides.length);

  // Render different views
  if (currentView === 'dashboard' && user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        {/* Dashboard Navigation */}
        <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-200/50 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-blue-500 rounded-xl flex items-center justify-center">
                  <Activity className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">FitTogether</h1>
                  <p className="text-xs text-gray-600">Welcome, {user.full_name}</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <Button 
                  variant="outline"
                  onClick={() => setCurrentView('leaderboard')}
                  className="text-blue-600 border-blue-200 hover:bg-blue-50"
                >
                  <Trophy className="w-4 h-4 mr-2" />
                  Leaderboard
                </Button>
                <Button 
                  variant="outline" 
                  onClick={handleLogout}
                  className="text-red-600 border-red-200 hover:bg-red-50"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </div>
            </div>
          </div>
        </nav>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Tabs defaultValue="overview" className="space-y-8">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="challenges">My Challenges</TabsTrigger>
              <TabsTrigger value="progress">Log Progress</TabsTrigger>
              <TabsTrigger value="explore">Explore</TabsTrigger>
              <TabsTrigger value="warnings">Health Alerts</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">Total Challenges</p>
                        <p className="text-2xl font-bold text-emerald-600">
                          {dashboardData?.stats?.total_challenges || 0}
                        </p>
                      </div>
                      <Trophy className="w-8 h-8 text-emerald-500" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">Active</p>
                        <p className="text-2xl font-bold text-blue-600">
                          {dashboardData?.stats?.active_challenges || 0}
                        </p>
                      </div>
                      <Timer className="w-8 h-8 text-blue-500" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">Completed</p>
                        <p className="text-2xl font-bold text-green-600">
                          {dashboardData?.stats?.completed_challenges || 0}
                        </p>
                      </div>
                      <Award className="w-8 h-8 text-green-500" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">Success Rate</p>
                        <p className="text-2xl font-bold text-purple-600">
                          {Math.round(dashboardData?.stats?.completion_rate || 0)}%
                        </p>
                      </div>
                      <BarChart3 className="w-8 h-8 text-purple-500" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Exercise Guidelines */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Heart className="w-5 h-5 mr-2 text-emerald-600" />
                    Your Age Group Exercise Guidelines
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {dashboardData?.exercise_guidelines && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-3">Recommended Activities</h4>
                        <div className="space-y-2">
                          {dashboardData.exercise_guidelines.activities?.map((activity, index) => (
                            <div key={index} className="flex items-center text-sm text-gray-600">
                              <CheckCircle className="w-4 h-4 text-emerald-500 mr-2" />
                              {activity}
                            </div>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-3">Guidelines</h4>
                        <div className="space-y-2 text-sm text-gray-600">
                          <p><strong>Age Range:</strong> {dashboardData.exercise_guidelines.age_range}</p>
                          <p><strong>Daily Activity:</strong> {dashboardData.exercise_guidelines.daily_minutes || dashboardData.exercise_guidelines.weekly_aerobic}</p>
                          <p><strong>Strength Training:</strong> {dashboardData.exercise_guidelines.strength_frequency}</p>
                          {dashboardData.exercise_guidelines.balance_frequency && (
                            <p><strong>Balance Training:</strong> {dashboardData.exercise_guidelines.balance_frequency}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* My Challenges Tab */}
            <TabsContent value="challenges" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {userChallenges.map((challenge) => {
                  // Calculate progress percentage
                  const totalProgress = progressByChallenge[challenge.challenge_id] || 0;
                  const percent = totalProgress > 0 ? 
                    Math.min(Math.round((totalProgress / challenge.target_value) * 100), 100) : 0;
                  
                  return (
                    <Card key={challenge.challenge_id} className="hover:shadow-lg transition-shadow">
                      <CardHeader>
                        <CardTitle className="text-lg">{challenge.name}</CardTitle>
                        <div className="flex space-x-2">
                          <Badge>{challenge.goal_type}</Badge>
                          <Badge variant="outline">{challenge.difficulty_level}</Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-gray-600 mb-4">{challenge.description}</p>
                        <div className="space-y-3">
                          <div className="flex justify-between text-sm">
                            <span>Target: {challenge.target_value} {challenge.goal_type}</span>
                            <span>{challenge.duration_days} days</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>Age Group: {challenge.age_groups.join(', ')}</span>
                          </div>
                          
                          {/* Only show progress if there's any logged */}
                          {totalProgress > 0 ? (
                            <>
                              <Progress value={percent} className="h-2" />
                              <p className="text-xs text-gray-500">{percent}% complete</p>
                            </>
                          ) : (
                            <>
                              <Progress value={0} className="h-2" />
                              <p className="text-xs text-gray-500">No progress logged yet</p>
                            </>
                          )}
                          
                          <div className="flex gap-2 pt-2">
                            <Button 
                              variant="success" 
                              className="w-full"
                              onClick={() => {
                                alert('Challenge started');
                                setCurrentChallenge(challenge);
                                setCurrentView('challengeDetails');
                              }}
                            >
                              Start
                            </Button>
                            <Button 
                              variant="destructive" 
                              className="w-full"
                              onClick={() => handleDeleteChallenge(challenge.challenge_id)}
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Delete
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>

            {/* Log Progress Tab */}
            <TabsContent value="progress" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Log Your Progress</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleLogProgress} className="space-y-4">
                    <div>
                      <Label>Select Challenge</Label>
                      <Select 
                        value={progressForm.challenge_id} 
                        onValueChange={(value) => setProgressForm({...progressForm, challenge_id: value})}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Choose a challenge" />
                        </SelectTrigger>
                        <SelectContent>
                          {userChallenges.map((challenge) => (
                            <SelectItem key={challenge.challenge_id} value={challenge.challenge_id}>
                              {challenge.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label>Progress Value</Label>
                      <Input
                        type="number"
                        placeholder="Enter your progress (e.g., steps, minutes)"
                        value={progressForm.value}
                        onChange={(e) => setProgressForm({...progressForm, value: e.target.value})}
                        required
                      />
                    </div>
                    
                    <div>
                      <Label>Notes (Optional)</Label>
                      <Textarea
                        placeholder="How did it go? Any notes?"
                        value={progressForm.notes}
                        onChange={(e) => setProgressForm({...progressForm, notes: e.target.value})}
                      />
                    </div>
                    
                    
                    <Button type="submit" disabled={loading} className="w-full">
                      {loading ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Logging...
                        </>
                      ) : 'Log Progress'}
                    </Button>
                   
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Explore Tab */}
            <TabsContent value="explore" className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-bold">Explore Challenges</h3>
                <Dialog>
                  <DialogTrigger asChild>
                   {/* <Button className="bg-gradient-to-r from-emerald-500 to-blue-500">
                      <Plus className="w-4 h-4 mr-2" />
                      Create Challenge
                    </Button> */}
                  </DialogTrigger>
                  <DialogContent className="max-w-lg" aria-describedby="challenge-desc">
                    <DialogHeader>
                      <DialogTitle>Create New Challenge</DialogTitle>
                    </DialogHeader>
                    <p id="challenge-desc" className="sr-only">
                      Form to create a new fitness challenge with name, description, goal type, target value, duration and difficulty level
                    </p>
                    
                    <form onSubmit={handleCreateChallenge} className="space-y-4">
                      <div>
                        <Label>Challenge Name</Label>
                        <Input
                          placeholder="e.g., Daily Walking Challenge"
                          value={challengeForm.name}
                          onChange={(e) => setChallengeForm({...challengeForm, name: e.target.value})}
                          required
                        />
                      </div>
                      
                      <div>
                        <Label>Description</Label>
                        <Textarea
                          placeholder="Describe your challenge..."
                          value={challengeForm.description}
                          onChange={(e) => setChallengeForm({...challengeForm, description: e.target.value})}
                          required
                        />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Goal Type</Label>
                          <Select 
                            value={challengeForm.goal_type} 
                            onValueChange={(value) => setChallengeForm({...challengeForm, goal_type: value})}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="steps">Steps</SelectItem>
                              <SelectItem value="workouts">Workouts</SelectItem>
                              <SelectItem value="cycling">Cycling</SelectItem>
                              <SelectItem value="yoga">Yoga</SelectItem>
                              <SelectItem value="strength">Strength Training</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div>
                          <Label>Target Value</Label>
                          <Input
                            type="number"
                            placeholder="e.g., 10000"
                            value={challengeForm.target_value}
                            onChange={(e) => setChallengeForm({...challengeForm, target_value: e.target.value})}
                            required
                          />
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Duration (days)</Label>
                          <Input
                            type="number"
                            placeholder="e.g., 30"
                            value={challengeForm.duration_days}
                            onChange={(e) => setChallengeForm({...challengeForm, duration_days: e.target.value})}
                            required
                          />
                        </div>
                        
                        <div>
                          <Label>Age Group</Label>
                          <Select 
                            value={challengeForm.age_groups[0] || ''} 
                            onValueChange={(value) => setChallengeForm({...challengeForm, age_groups: [value]})}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select age group" />
                            </SelectTrigger>
                            <SelectContent>
                              {ageGroups.map((group) => (
                                <SelectItem key={group.value} value={group.value}>
                                  {group.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      
                      <div>
                        <Label>Difficulty</Label>
                        <Select 
                          value={challengeForm.difficulty_level} 
                          onValueChange={(value) => setChallengeForm({...challengeForm, difficulty_level: value})}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="easy">Easy</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="hard">Hard</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <Button type="submit" disabled={loading} className="w-full">
                        {loading ? (
                          <>
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Creating...
                          </>
                        ) : 'Create Challenge'}
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {challenges.filter(challenge => !challenge.is_joined).map((challenge) => (
                  <Card key={challenge.challenge_id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <CardTitle className="text-lg">{challenge.name}</CardTitle>
                      <div className="flex space-x-2">
                        <Badge>{challenge.goal_type}</Badge>
                        <Badge variant="outline">{challenge.difficulty_level}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-gray-600 mb-4">{challenge.description}</p>
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span>Target: {challenge.target_value} {challenge.goal_type}</span>
                          <span>{challenge.duration_days} days</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>{challenge.participants_count} participants</span>
                          <span className="text-emerald-600">Age groups: {challenge.age_groups.join(', ')}</span>
                        </div>
                        <Button 
                          variant="outline" 
                          className="w-full"
                          onClick={() => handleJoinChallenge(challenge.challenge_id)}
                        >
                          Join Challenge
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* Health Warnings Tab */}
            <TabsContent value="warnings" className="space-y-6">
              <div className="space-y-4">
                {healthWarnings.length > 0 ? (
                  healthWarnings.map((warning) => (
                    <Alert key={warning.warning_id} className={`border-l-4 ${
                      warning.severity === 'high' ? 'border-red-500 bg-red-50' :
                      warning.severity === 'medium' ? 'border-yellow-500 bg-yellow-50' :
                      'border-blue-500 bg-blue-50'
                    }`}>
                      <AlertTriangle className={`h-4 w-4 ${
                        warning.severity === 'high' ? 'text-red-500' :
                        warning.severity === 'medium' ? 'text-yellow-500' :
                        'text-blue-500'
                      }`} />
                      <AlertDescription>
                        <div className="space-y-3">
                          <div>
                            <h4 className="font-semibold text-gray-900">{warning.message}</h4>
                            <p className="text-sm text-gray-600 mt-1">
                              Severity: <span className="capitalize font-medium">{warning.severity}</span>
                            </p>
                          </div>
                          
                          {warning.warning_image_url && (
                            <div className="mt-3">
                              <img 
                                src={warning.warning_image_url} 
                                alt="Health warning illustration"
                                className="rounded-lg max-w-xs"
                              />
                            </div>
                          )}
                          
                          <div>
                            <h5 className="font-medium text-gray-900 mb-2">Potential Health Risks:</h5>
                            <ul className="space-y-1">
                              {warning.age_specific_risks.map((risk, index) => (
                                <li key={index} className="text-sm text-gray-600 flex items-center">
                                  <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mr-2"></div>
                                  {risk}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </AlertDescription>
                    </Alert>
                  ))
                ) : (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">Great Job!</h3>
                      <p className="text-gray-600">No health warnings at this time. Keep up the excellent work with your fitness routine!</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    );
  }

  if (currentView === 'leaderboard' && user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-200/50 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <Button 
                variant="ghost"
                onClick={() => setCurrentView('dashboard')}
                className="text-gray-600 hover:text-gray-900"
              >
                <ChevronLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
              <h1 className="text-xl font-bold text-gray-900">Global Leaderboard</h1>
              <div className="w-20"></div>
            </div>
          </div>
        </nav>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card className="p-6">
            <div className="mb-6 flex justify-between items-center">
              <div className="relative w-72">
                <Input
                  type="search"
                  placeholder="Search players..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
                <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              </div>
              <Select defaultValue="all">
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by age group" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Age Groups</SelectItem>
                  <SelectItem value="kids">Kids (5-12)</SelectItem>
                  <SelectItem value="youth">Youth (13-17)</SelectItem>
                  <SelectItem value="adults">Adults (18-64)</SelectItem>
                  <SelectItem value="seniors">Seniors (65+)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[100px]">Rank</TableHead>
                    <TableHead>Player</TableHead>
                    <TableHead className="text-right">Points</TableHead>
                    <TableHead className="text-center">Challenges</TableHead>
                    <TableHead className="text-center">Age Group</TableHead>
                    <TableHead>Achievements</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {staticLeaderboard
                    .filter(player => 
                      player.name.toLowerCase().includes(searchQuery.toLowerCase())
                    )
                    .map((player) => (
                      <TableRow key={player.rank}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            {player.rank === 1 ? (
                              <Trophy className="w-5 h-5 text-yellow-500" />
                            ) : player.rank === 2 ? (
                              <Trophy className="w-5 h-5 text-gray-400" />
                            ) : player.rank === 3 ? (
                              <Trophy className="w-5 h-5 text-amber-600" />
                            ) : (
                              <span>{player.rank}</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>{player.name}</TableCell>
                        <TableCell className="text-right font-medium">
                          {player.points.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-center">{player.challenges_completed}</TableCell>
                        <TableCell className="text-center capitalize">{player.age_group}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            {player.badges.map((badge, idx) => (
                              <Badge key={idx} variant="secondary">
                                {badge}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  if (currentView === 'challengeDetails' && user && currentChallenge) {
    // You can expand this with more features as needed!
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <nav className="sticky top-0 z-50 bg-white/95 border-b border-gray-200/50 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center h-16">
            <Button variant="ghost" onClick={() => setCurrentView('dashboard')}>
              <ChevronLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <h1 className="text-xl font-bold text-gray-900 ml-4">{currentChallenge.name}</h1>
          </div>
        </nav>
        <div className="max-w-3xl mx-auto px-4 py-8">
          <Card>
            <CardHeader>
              <CardTitle>{currentChallenge.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-4 text-gray-700">{currentChallenge.description}</p>
              <div className="flex gap-4 mb-4">
                <Badge>{currentChallenge.goal_type}</Badge>
                <Badge variant="outline">{currentChallenge.difficulty_level}</Badge>
                <Badge variant="secondary">{currentChallenge.age_groups.join(', ')}</Badge>
              </div>
              <div className="mb-4">
                <strong>Target:</strong> {currentChallenge.target_value} {currentChallenge.goal_type}<br/>
                <strong>Duration:</strong> {currentChallenge.duration_days} days
              </div>
              {/* Add more features here, e.g. progress, tips, rewards, etc. */}
              {/* <Button
                className="mt-4"
                onClick={() => {
                  setProgressForm(prev => ({
                    ...prev,
                    challenge_id: currentChallenge.challenge_id
                  }));
                  setCurrentView('progress');
                }}
              >
                Log Progress
              </Button> */}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Landing page view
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
              <Dialog open={authDialog} onOpenChange={setAuthDialog}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="text-emerald-600 border-emerald-200 hover:bg-emerald-50">
                    <User className="w-4 h-4 mr-2" />
                    Login
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md" aria-describedby="auth-dialog-description">
                  <DialogHeader>
                    <DialogTitle>{authMode === 'login' ? 'Welcome Back' : 'Join FitTogether'}</DialogTitle>
                  </DialogHeader>
                  <p id="auth-dialog-description" className="sr-only">
                    {authMode === 'login' ? 'Login form' : 'Registration form'}
                  </p>
                  
                  <Tabs value={authMode} onValueChange={setAuthMode}>
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="login">Login</TabsTrigger>
                      <TabsTrigger value="register">Register</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="login">
                      <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                          <Label>Email</Label>
                          <Input
                            type="email"
                            placeholder="your@email.com"
                            value={loginForm.email}
                            onChange={(e) => setLoginForm({...loginForm, email: e.target.value})}
                            required
                          />
                        </div>
                        <div>
                          <Label>Password</Label>
                          <div className="relative">
                            <Input
                              type={showPassword ? "text" : "password"}
                              placeholder="Your password"
                              value={loginForm.password}
                              onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                              required
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="absolute right-1 top-1/2 -translate-y-1/2"
                              onClick={() => setShowPassword(!showPassword)}
                            >
                              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </Button>
                          </div>
                        </div>
                        <Button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-emerald-500 to-blue-500">
                          {loading ? (
                            <>
                              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              Signing in...
                            </>
                          ) : 'Sign In'}
                        </Button>
                      </form>
                    </TabsContent>
                    
                    <TabsContent value="register">
                      <form onSubmit={handleRegister} className="space-y-4">
                        <div>
                          <Label>Full Name</Label>
                          <Input
                            placeholder="Your full name"
                            value={registerForm.full_name}
                            onChange={(e) => setRegisterForm({...registerForm, full_name: e.target.value})}
                            required
                          />
                        </div>
                        <div>
                          <Label>Email</Label>
                          <Input
                            type="email"
                            placeholder="your@email.com"
                            value={registerForm.email}
                            onChange={(e) => setRegisterForm({...registerForm, email: e.target.value})}
                            required
                          />
                        </div>
                        <div>
                          <Label>Password</Label>
                          <div className="relative">
                            <Input
                              type={showPassword ? "text" : "password"}
                              placeholder="Create a password (min 6 characters)"
                              value={registerForm.password}
                              onChange={(e) => setRegisterForm({...registerForm, password: e.target.value})}
                              required
                              minLength={6}
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="absolute right-1 top-1/2 -translate-y-1/2"
                              onClick={() => setShowPassword(!showPassword)}
                            >
                              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </Button>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label>Age Group</Label>
                            <Select 
                              value={registerForm.age_group} 
                              onValueChange={(value) => setRegisterForm({...registerForm, age_group: value})}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select age" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="kids">Kids (5-12)</SelectItem>
                                <SelectItem value="youth">Youth (13-17)</SelectItem>
                                <SelectItem value="adults">Adults (18-64)</SelectItem>
                                <SelectItem value="seniors">Seniors (65+)</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label>Fitness Level</Label>
                            <Select 
                              value={registerForm.fitness_level} 
                              onValueChange={(value) => setRegisterForm({...registerForm, fitness_level: value})}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select level" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="beginner">Beginner</SelectItem>
                                <SelectItem value="intermediate">Intermediate</SelectItem>
                                <SelectItem value="advanced">Advanced</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <Button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-emerald-500 to-blue-500">
                          {loading ? (
                            <>
                              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              Creating account...
                            </>
                          ) : 'Create Account'}
                        </Button>
                      </form>
                    </TabsContent>
                  </Tabs>
                </DialogContent>
              </Dialog>
              
              <Button 
                className="bg-gradient-to-r from-emerald-500 to-blue-500 hover:from-emerald-600 hover:to-blue-600 text-white"
                onClick={() => setAuthDialog(true)}
              >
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
              <Button 
                size="lg" 
                className="bg-gradient-to-r from-emerald-500 to-blue-500 hover:from-emerald-600 hover:to-blue-600 text-white px-8 py-4 text-lg font-semibold rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                onClick={() => setAuthDialog(true)}
              >
                Start Your Challenge <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="border-2 border-emerald-500 text-emerald-700 hover:bg-emerald-50 px-8 py-4 text-lg font-semibold rounded-full"
                onClick={() => document.getElementById('challenges').scrollIntoView({ behavior: 'smooth' })}
              >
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
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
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
                          
                          <Button 
                            className="bg-white text-gray-900 hover:bg-gray-100 font-semibold px-6 py-3 rounded-full"
                            onClick={() => setAuthDialog(true)}
                          >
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
                    index === currentSlide ? "bg-emerald-500" : "bg-gray-300"
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-blue-500 rounded-xl flex items-center justify-center">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold">FitTogether</h1>
                <p className="text-sm text-gray-400">Fitness for Everyone</p>
              </div>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed mb-8">
              Where wellness is for everyone. Join our community and make fitness a shared journey across all ages and abilities.
            </p>
            <div className="border-t border-gray-800 pt-8">
              <p className="text-gray-400 text-sm">
                &copy; 2023 FitTogether. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;