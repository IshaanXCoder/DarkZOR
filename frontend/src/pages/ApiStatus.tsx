import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";

const BACKEND_URL = 'http://localhost:3001';

const ApiStatus = () => {
  const [status, setStatus] = useState<any>({});
  const [loading, setLoading] = useState(false);

  const testEndpoint = async (name: string, url: string) => {
    try {
      console.log(`Testing ${name}:`, url);
      const response = await fetch(url);
      const data = await response.json();
      
      return {
        name,
        url,
        status: response.ok ? 'OK' : 'ERROR',
        statusCode: response.status,
        data: data,
        error: null
      };
    } catch (error: any) {
      console.error(`${name} failed:`, error);
      return {
        name,
        url,
        status: 'ERROR',
        statusCode: 0,
        data: null,
        error: error.message
      };
    }
  };

  const runTests = async () => {
    setLoading(true);
    
    const tests = [
      testEndpoint('Health Check', `${BACKEND_URL}/api/health`),
      testEndpoint('Chains', `${BACKEND_URL}/api/chains`),
      testEndpoint('Tokens', `${BACKEND_URL}/api/tokens`),
    ];

    const results = await Promise.all(tests);
    
    const statusObj: any = {};
    results.forEach(result => {
      statusObj[result.name] = result;
    });
    
    setStatus(statusObj);
    setLoading(false);
  };

  useEffect(() => {
    runTests();
  }, []);

  return (
    <div className="max-w-4xl mx-auto py-10 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-sky-400">API Status</h1>
        <p className="text-slate-400">
          Testing backend API connectivity
        </p>
      </div>

      <div className="flex justify-center">
        <Button onClick={runTests} disabled={loading}>
          {loading ? 'Testing...' : 'Refresh Tests'}
        </Button>
      </div>

      <div className="space-y-4">
        {Object.entries(status).map(([name, result]: [string, any]) => (
          <Card key={name} className="bg-slate-900 border border-slate-700">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>{result.name}</span>
                <span className={`px-2 py-1 text-xs rounded-full ${
                  result.status === 'OK' ? 'bg-green-800 text-green-200' : 'bg-red-800 text-red-200'
                }`}>
                  {result.status} ({result.statusCode})
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-sm text-slate-400">URL: {result.url}</p>
              
              {result.error && (
                <div className="p-2 bg-red-900/30 border border-red-700 rounded">
                  <p className="text-red-300 text-sm">Error: {result.error}</p>
                </div>
              )}
              
              {result.data && (
                <div className="p-2 bg-slate-800 rounded">
                  <p className="text-xs text-slate-300 mb-2">Response:</p>
                  <pre className="text-xs text-slate-300 overflow-x-auto">
                    {JSON.stringify(result.data, null, 2)}
                  </pre>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="text-center text-sm text-slate-500">
        <p>Backend URL: {BACKEND_URL}</p>
        <p>If all tests show OK but the main app fails, check browser console for CORS errors</p>
      </div>
    </div>
  );
};

export default ApiStatus;

