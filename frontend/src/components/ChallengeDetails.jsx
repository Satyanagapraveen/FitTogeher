import React from 'react';
import { 
  ArrowLeft, Trophy, Calendar, Clock, Target, Dumbbell, 
  LineChart, Play, Users, Award
} from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import RunningLoader from './RunningLoader';

const ChallengeDetails = ({ challenge, progress, onBack, onStartProgress, loading }) => {
  // Calculate progress percentage
  const totalProgress = progress || 0;
  const percent = totalProgress > 0 ? 
    Math.min(Math.round((totalProgress / challenge.target_value) * 100), 100) : 0;
  
  // Get difficulty color
  const difficultyColor = 
    challenge.difficulty_level === 'easy' ? 'text-green-600' :
    challenge.difficulty_level === 'medium' ? 'text-amber-600' :
    'text-red-600';
  
  // Get estimated completion time
  const estimatedDays = challenge.duration_days;
  const startDate = new Date();
  const endDate = new Date(startDate);
  endDate.setDate(startDate.getDate() + estimatedDays);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center mb-8">
        <Button 
          variant="ghost" 
          className="mr-4"
          onClick={onBack}
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back
        </Button>
        <h1 className="text-3xl font-bold flex-1">{challenge.name}</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xl">Challenge Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 mb-6">{challenge.description}</p>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-blue-50 rounded-lg p-3 text-center">
                  <Target className="w-6 h-6 text-blue-600 mx-auto mb-1" />
                  <p className="text-xs text-gray-500">Goal</p>
                  <p className="font-semibold text-gray-800">{challenge.target_value} {challenge.goal_type}</p>
                </div>
                
                <div className="bg-green-50 rounded-lg p-3 text-center">
                  <Calendar className="w-6 h-6 text-green-600 mx-auto mb-1" />
                  <p className="text-xs text-gray-500">Duration</p>
                  <p className="font-semibold text-gray-800">{challenge.duration_days} days</p>
                </div>
                
                <div className="bg-amber-50 rounded-lg p-3 text-center">
                  <Dumbbell className="w-6 h-6 text-amber-600 mx-auto mb-1" />
                  <p className="text-xs text-gray-500">Difficulty</p>
                  <p className={`font-semibold capitalize ${difficultyColor}`}>{challenge.difficulty_level}</p>
                </div>
                
                <div className="bg-purple-50 rounded-lg p-3 text-center">
                  <Users className="w-6 h-6 text-purple-600 mx-auto mb-1" />
                  <p className="text-xs text-gray-500">Age Group</p>
                  <p className="font-semibold text-gray-800">{challenge.age_groups.join(', ')}</p>
                </div>
              </div>
              
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-800">Your Progress</h3>
                {totalProgress > 0 ? (
                  <>
                    <Progress value={percent} className="h-3" />
                    <div className="flex justify-between text-sm">
                      <span>{totalProgress} of {challenge.target_value} {challenge.goal_type}</span>
                      <span className="font-medium text-emerald-600">{percent}% complete</span>
                    </div>
                  </>
                ) : (
                  <>
                    <Progress value={0} className="h-3" />
                    <div className="flex justify-between text-sm">
                      <span>0 of {challenge.target_value} {challenge.goal_type}</span>
                      <span>No progress logged yet</span>
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xl">Tips to Complete This Challenge</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                <li className="flex items-start">
                  <div className="bg-emerald-100 rounded-full p-1 mr-3 mt-0.5">
                    <Award className="w-4 h-4 text-emerald-600" />
                  </div>
                  <p className="text-gray-700">Break down your goal into smaller daily targets to make it more manageable.</p>
                </li>
                <li className="flex items-start">
                  <div className="bg-emerald-100 rounded-full p-1 mr-3 mt-0.5">
                    <Award className="w-4 h-4 text-emerald-600" />
                  </div>
                  <p className="text-gray-700">Schedule regular times in your day for this activity to build consistency.</p>
                </li>
                <li className="flex items-start">
                  <div className="bg-emerald-100 rounded-full p-1 mr-3 mt-0.5">
                    <Award className="w-4 h-4 text-emerald-600" />
                  </div>
                  <p className="text-gray-700">Log your progress daily to stay on track and maintain motivation.</p>
                </li>
                <li className="flex items-start">
                  <div className="bg-emerald-100 rounded-full p-1 mr-3 mt-0.5">
                    <Award className="w-4 h-4 text-emerald-600" />
                  </div>
                  <p className="text-gray-700">Find a friend or family member to join you for added accountability.</p>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardContent className="p-6">
              <Button 
                className="w-full bg-gradient-to-r from-emerald-500 to-blue-500 mb-4 h-12"
                onClick={onStartProgress}
                disabled={loading}
              >
                {loading ? (
                  <div className="flex items-center">
                    <RunningLoader className="mr-2" />
                    <span>Loading...</span>
                  </div>
                ) : (
                  <>
                    <Play className="w-5 h-5 mr-2" />
                    Log Progress Now
                  </>
                )}
              </Button>
              
              <div className="text-center mb-6">
                <p className="text-sm text-gray-500">
                  Log your daily progress to track your success
                </p>
              </div>
              
              <div className="bg-blue-50 rounded-xl p-4 mb-6">
                <h3 className="font-semibold text-gray-800 mb-2 flex items-center">
                  <Clock className="w-5 h-5 text-blue-600 mr-2" />
                  Timeline
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Start Date:</span>
                    <span className="font-medium">{startDate.toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Expected End:</span>
                    <span className="font-medium">{endDate.toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Daily Target:</span>
                    <span className="font-medium">
                      {Math.ceil(challenge.target_value / challenge.duration_days)} {challenge.goal_type}/day
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="bg-amber-50 rounded-xl p-4">
                <h3 className="font-semibold text-gray-800 mb-2 flex items-center">
                  <Trophy className="w-5 h-5 text-amber-600 mr-2" />
                  Rewards
                </h3>
                <div className="space-y-2 text-sm">
                  <p className="text-gray-700">Complete this challenge to earn:</p>
                  <div className="flex items-center">
                    <Badge className="bg-amber-100 text-amber-800 border-amber-200">
                      {challenge.name} Badge
                    </Badge>
                  </div>
                  <p className="text-gray-700 mt-2">Health benefits:</p>
                  <ul className="list-disc pl-5 text-gray-700 space-y-1">
                    <li>Improved fitness level</li>
                    <li>Better mental well-being</li>
                    <li>Increased energy levels</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xl">Challenge Stats</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Participants:</span>
                  <span className="font-medium">{challenge.participants_count || 12}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Avg. Completion:</span>
                  <span className="font-medium">73%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Success Rate:</span>
                  <span className="font-medium">68%</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ChallengeDetails;