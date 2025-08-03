'use client'

import { useState, useEffect } from 'react'
import { SystemMetrics } from '@/lib/dashboard/types'
import { ProgressBar, MetricTrend } from '@/components/dashboard/DashboardStats'
import {
  ServerIcon,
  CpuChipIcon,
  CircleStackIcon,
  CloudIcon,
  ChartBarIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon
} from '@heroicons/react/24/outline'

interface SystemOverviewProps {
  metrics: SystemMetrics
}

export default function SystemOverview({ metrics }: SystemOverviewProps) {
  const [realtimeMetrics, setRealtimeMetrics] = useState(metrics)
  const [isLive, setIsLive] = useState(false)

  useEffect(() => {
    // Simulate real-time updates
    if (isLive) {
      const interval = setInterval(() => {
        setRealtimeMetrics(prev => ({
          ...prev,
          cpuUsage: Math.max(10, Math.min(90, prev.cpuUsage + (Math.random() - 0.5) * 10)),
          memoryUsage: Math.max(40, Math.min(95, prev.memoryUsage + (Math.random() - 0.5) * 5)),
          activeConnections: Math.max(500, prev.activeConnections + Math.floor((Math.random() - 0.5) * 100)),
          responseTime: Math.max(100, Math.min(1000, prev.responseTime + (Math.random() - 0.5) * 50))
        }))
      }, 2000)

      return () => clearInterval(interval)
    }
  }, [isLive])

  const getHealthStatus = () => {
    const { cpuUsage, memoryUsage, errorRate, serverUptime } = realtimeMetrics
    
    if (serverUptime < 99 || errorRate > 0.05 || cpuUsage > 80 || memoryUsage > 85) {
      return { status: 'critical', color: 'red', icon: ExclamationTriangleIcon }
    } else if (errorRate > 0.02 || cpuUsage > 60 || memoryUsage > 70) {
      return { status: 'warning', color: 'yellow', icon: ExclamationTriangleIcon }
    } else {
      return { status: 'healthy', color: 'green', icon: CheckCircleIcon }
    }
  }

  const healthStatus = getHealthStatus()
  const HealthIcon = healthStatus.icon

  // Generate sample trend data
  const cpuTrend = Array.from({ length: 7 }, (_, i) => ({
    label: `Day ${i + 1}`,
    value: Math.floor(Math.random() * 40 + 30)
  }))

  const memoryTrend = Array.from({ length: 7 }, (_, i) => ({
    label: `Day ${i + 1}`,
    value: Math.floor(Math.random() * 30 + 50)
  }))

  const formatBytes = (bytes: number) => {
    const gb = bytes / (1024 * 1024 * 1024)
    return `${gb.toFixed(1)} GB`
  }

  const formatUptime = (uptime: number) => {
    const days = Math.floor(uptime * 365 / 100)
    const hours = Math.floor((uptime * 365 * 24 / 100) % 24)
    return `${days}d ${hours}h`
  }

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <ServerIcon className="h-6 w-6 text-blue-600 mr-2" />
            <h3 className="text-lg font-medium text-gray-900">System Overview</h3>
          </div>
          <div className="flex items-center space-x-4">
            {/* Health Status */}
            <div className="flex items-center space-x-2">
              <HealthIcon className={`h-5 w-5 text-${healthStatus.color}-600`} />
              <span className={`text-sm font-medium text-${healthStatus.color}-600 capitalize`}>
                {healthStatus.status}
              </span>
            </div>
            
            {/* Live Toggle */}
            <button
              onClick={() => setIsLive(!isLive)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                isLive ? 'bg-blue-600' : 'bg-gray-200'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  isLive ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
            <span className="text-sm text-gray-600">Live Updates</span>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="space-y-6">
          {/* Server Status */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-3">Server Health</h4>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-gray-600">Uptime</span>
                    <span className="text-sm font-medium text-gray-900">
                      {realtimeMetrics.serverUptime}% ({formatUptime(realtimeMetrics.serverUptime)})
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all duration-300 ${
                        realtimeMetrics.serverUptime > 99 ? 'bg-green-500' : 
                        realtimeMetrics.serverUptime > 95 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${realtimeMetrics.serverUptime}%` }}
                    ></div>
                  </div>
                </div>

                <div>
                  <ProgressBar
                    value={realtimeMetrics.cpuUsage}
                    max={100}
                    label="CPU Usage"
                    color={realtimeMetrics.cpuUsage > 80 ? 'red' : realtimeMetrics.cpuUsage > 60 ? 'yellow' : 'green'}
                  />
                </div>

                <div>
                  <ProgressBar
                    value={realtimeMetrics.memoryUsage}
                    max={100}
                    label="Memory Usage"
                    color={realtimeMetrics.memoryUsage > 85 ? 'red' : realtimeMetrics.memoryUsage > 70 ? 'yellow' : 'green'}
                  />
                </div>

                <div>
                  <ProgressBar
                    value={realtimeMetrics.storageUsed}
                    max={100}
                    label="Storage Usage"
                    color={realtimeMetrics.storageUsed > 90 ? 'red' : realtimeMetrics.storageUsed > 75 ? 'yellow' : 'blue'}
                  />
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-3">Performance Metrics</h4>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <ClockIcon className="h-5 w-5 text-blue-600 mr-2" />
                    <span className="text-sm text-gray-600">Response Time</span>
                  </div>
                  <span className={`text-sm font-medium ${
                    realtimeMetrics.responseTime > 500 ? 'text-red-600' : 
                    realtimeMetrics.responseTime > 300 ? 'text-yellow-600' : 'text-green-600'
                  }`}>
                    {realtimeMetrics.responseTime}ms
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <CloudIcon className="h-5 w-5 text-purple-600 mr-2" />
                    <span className="text-sm text-gray-600">Active Connections</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">
                    {realtimeMetrics.activeConnections.toLocaleString()}
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <CircleStackIcon className="h-5 w-5 text-green-600 mr-2" />
                    <span className="text-sm text-gray-600">DB Connections</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">
                    {realtimeMetrics.databaseConnections}/20
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <ExclamationTriangleIcon className="h-5 w-5 text-red-600 mr-2" />
                    <span className="text-sm text-gray-600">Error Rate</span>
                  </div>
                  <span className={`text-sm font-medium ${
                    realtimeMetrics.errorRate > 0.05 ? 'text-red-600' : 
                    realtimeMetrics.errorRate > 0.02 ? 'text-yellow-600' : 'text-green-600'
                  }`}>
                    {(realtimeMetrics.errorRate * 100).toFixed(2)}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Resource Trends */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <MetricTrend
              title="CPU Usage Trend (7 days)"
              data={cpuTrend}
              color="blue"
            />
            <MetricTrend
              title="Memory Usage Trend (7 days)"
              data={memoryTrend}
              color="purple"
            />
          </div>

          {/* Network & Bandwidth */}
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-3">Network & Bandwidth</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {formatBytes(realtimeMetrics.bandwidthUsed * 1024 * 1024 * 1024)}
                </div>
                <div className="text-sm text-blue-800">Bandwidth Used</div>
                <div className="text-xs text-blue-600 mt-1">This month</div>
              </div>
              
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {formatBytes(realtimeMetrics.storageUsed * 1024 * 1024 * 1024)}
                </div>
                <div className="text-sm text-green-800">Storage Used</div>
                <div className="text-xs text-green-600 mt-1">Total capacity</div>
              </div>
              
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  {realtimeMetrics.activeConnections}
                </div>
                <div className="text-sm text-purple-800">Active Sessions</div>
                <div className="text-xs text-purple-600 mt-1">Current load</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}