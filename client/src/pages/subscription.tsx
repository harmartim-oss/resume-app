import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Star, CreditCard, ArrowLeft, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";

const PRICING_PLANS = [
  {
    id: "free",
    name: "Free",
    price: 0,
    period: "",
    description: "Perfect for trying out the platform",
    features: [
      "3 resume generations",
      "Basic templates", 
      "File upload & analysis",
      "Text copy-paste input",
      "Basic job matching",
      "Community support"
    ],
    buttonText: "Current Plan",
    popular: false,
    stripePriceId: null
  },
  {
    id: "basic",
    name: "Basic",
    price: 9,
    period: "/month", 
    description: "Great for active job seekers",
    features: [
      "20 resume generations per month",
      "All professional templates",
      "AI improvement suggestions", 
      "Job description matching",
      "3 mock interview sessions",
      "Script execution & preview",
      "Priority email support",
      "Advanced formatting options"
    ],
    buttonText: "Upgrade to Basic",
    popular: true,
    stripePriceId: "price_basic_monthly" // Replace with actual Stripe price ID
  },
  {
    id: "premium", 
    name: "Premium",
    price: 19,
    period: "/month",
    description: "For professionals and recruiters",
    features: [
      "Unlimited resume generations",
      "Premium templates & themes", 
      "Advanced AI analysis & insights",
      "Unlimited job description matching",
      "Unlimited mock interview practice",
      "Resume tailoring suggestions",
      "Custom branding & styling",
      "24/7 priority support",
      "API access & integrations",
      "Team collaboration tools",
      "Export to multiple formats"
    ],
    buttonText: "Go Premium",
    popular: false,
    stripePriceId: "price_premium_monthly" // Replace with actual Stripe price ID
  }
];

export default function Subscription() {
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const { toast } = useToast();
  const { user, isLoading } = useAuth();

  const upgradeMutation = useMutation({
    mutationFn: async (priceId: string) => {
      const response = await apiRequest("POST", "/api/create-subscription", { priceId });
      return await response.json();
    },
    onSuccess: (data) => {
      // In a real implementation, you would redirect to Stripe Checkout
      toast({
        title: "Redirecting to Payment",
        description: "You'll be redirected to complete your subscription upgrade.",
      });
      // Simulate redirect to payment page
      window.open(`https://checkout.stripe.com/pay/${data.clientSecret}`, '_blank');
    },
    onError: (error) => {
      toast({
        title: "Upgrade Failed",
        description: error instanceof Error ? error.message : "Failed to process upgrade",
        variant: "destructive",
      });
    },
    onSettled: () => {
      setIsProcessing(null);
    }
  });

  const handleUpgrade = (planId: string, stripePriceId: string | null) => {
    if (!stripePriceId || !user) return;
    
    setIsProcessing(planId);
    upgradeMutation.mutate(stripePriceId);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  const currentPlan = user?.subscriptionTier || "free";

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-lg border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => window.location.href = "/"}
              >
                <ArrowLeft className="mr-2" size={16} />
                Back to Dashboard
              </Button>
              <h1 className="text-xl font-semibold text-gray-900">Subscription Plans</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                Current Plan: <span className="font-semibold">{currentPlan.toUpperCase()}</span>
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Choose Your <span className="text-blue-600">Perfect Plan</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Unlock the full power of AI-driven resume generation and analysis. 
            Upgrade to access advanced features and unlimited generations.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {PRICING_PLANS.map((plan) => (
            <Card 
              key={plan.id}
              className={`relative shadow-xl border-0 ${
                plan.popular 
                  ? "bg-gradient-to-br from-blue-600 to-purple-600 text-white scale-105" 
                  : "bg-white"
              } ${currentPlan === plan.id ? "ring-4 ring-green-500" : ""}`}
            >
              {plan.popular && (
                <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-yellow-500 text-yellow-900">
                  <Star className="mr-1" size={12} />
                  Most Popular
                </Badge>
              )}
              
              {currentPlan === plan.id && (
                <Badge className="absolute -top-3 right-4 bg-green-500 text-white">
                  Current Plan
                </Badge>
              )}

              <CardHeader className="text-center pb-4">
                <CardTitle className={`text-2xl font-bold ${plan.popular ? "text-white" : "text-gray-900"}`}>
                  {plan.name}
                </CardTitle>
                <div className={`text-4xl font-bold ${plan.popular ? "text-white" : "text-gray-900"}`}>
                  ${plan.price}
                  <span className={`text-lg font-normal ${plan.popular ? "text-blue-100" : "text-gray-600"}`}>
                    {plan.period}
                  </span>
                </div>
                <p className={`${plan.popular ? "text-blue-100" : "text-gray-600"}`}>
                  {plan.description}
                </p>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  {plan.features.map((feature, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <CheckCircle 
                        className={`${plan.popular ? "text-blue-200" : "text-green-600"}`} 
                        size={16} 
                      />
                      <span className={`text-sm ${plan.popular ? "text-blue-100" : "text-gray-700"}`}>
                        {feature}
                      </span>
                    </div>
                  ))}
                </div>
                
                <Button
                  onClick={() => handleUpgrade(plan.id, plan.stripePriceId)}
                  disabled={
                    currentPlan === plan.id || 
                    isProcessing === plan.id || 
                    !plan.stripePriceId ||
                    !user
                  }
                  className={`w-full mt-6 font-semibold py-3 ${
                    plan.popular 
                      ? "bg-white text-blue-600 hover:bg-blue-50" 
                      : currentPlan === plan.id
                      ? "bg-green-600 text-white cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-700 text-white"
                  }`}
                  size="lg"
                >
                  {isProcessing === plan.id ? (
                    <>
                      <div className="animate-spin w-4 h-4 border-2 border-current border-t-transparent rounded-full mr-2" />
                      Processing...
                    </>
                  ) : currentPlan === plan.id ? (
                    "Current Plan"
                  ) : plan.stripePriceId ? (
                    <>
                      <CreditCard className="mr-2" size={16} />
                      {plan.buttonText}
                    </>
                  ) : (
                    plan.buttonText
                  )}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Features Comparison */}
        <Card className="bg-white shadow-xl border-0">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold text-gray-900 flex items-center justify-center">
              <Sparkles className="mr-2 text-yellow-500" size={24} />
              Why Upgrade?
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="text-blue-600" size={32} />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">AI-Powered Analysis</h3>
                <p className="text-gray-600 text-sm">
                  Get intelligent suggestions to improve your resume content and formatting
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="text-green-600" size={32} />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Unlimited Generations</h3>
                <p className="text-gray-600 text-sm">
                  Create as many resumes as you need without credit limitations
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Star className="text-purple-600" size={32} />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Premium Templates</h3>
                <p className="text-gray-600 text-sm">
                  Access exclusive designs and customization options
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CreditCard className="text-orange-600" size={32} />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Priority Support</h3>
                <p className="text-gray-600 text-sm">
                  Get help when you need it with dedicated customer support
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}