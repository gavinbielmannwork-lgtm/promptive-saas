import { Bot, MessageSquare, BrainCircuit } from 'lucide-react';

export default function MarketingHomePage() {
  return (
    <div className="bg-white text-gray-800">
      {/* Hero Section */}
      <main className="container mx-auto px-6 py-24 text-center">
        <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-4">
          Create an AI Chatbot That Actually Understands Your Business
        </h1>
        <p className="text-lg md:text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
          Promptive allows you to build and deploy intelligent, custom-trained AI chatbots with long-term memory, all managed from one simple platform.
        </p>
        <a
          href="/signup"
          className="bg-blue-600 text-white font-bold py-3 px-8 rounded-lg hover:bg-blue-700 transition duration-300 text-lg"
        >
          Get Started for Free
        </a>
      </main>

      {/* Features Section */}
      <section className="bg-gray-50 py-20">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12">
            Why Choose Promptive?
          </h2>
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div className="p-8 bg-white rounded-lg shadow-md">
              <BrainCircuit className="h-12 w-12 text-blue-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">Custom Knowledge Base</h3>
              <p className="text-gray-600">
                Train your chatbot on your own documents, FAQs, and data to provide accurate, context-aware answers that are specific to your business.
              </p>
            </div>
            <div className="p-8 bg-white rounded-lg shadow-md">
              <Bot className="h-12 w-12 text-blue-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">Long-Term Memory</h3>
              <p className="text-gray-600">
                Our AI remembers past conversations with your users, providing a personalized and continuous experience across multiple sessions.
              </p>
            </div>
            <div className="p-8 bg-white rounded-lg shadow-md">
              <MessageSquare className="h-12 w-12 text-blue-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">Easy Embed & Customize</h3>
              <p className="text-gray-600">
                Integrate your chatbot onto any website with a simple copy-paste script. Customize its appearance to perfectly match your brand.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}