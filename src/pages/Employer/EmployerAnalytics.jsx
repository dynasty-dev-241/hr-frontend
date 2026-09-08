import React, { useEffect, useState } from "react";
import { getEmployerAnalyticsOverview } from "./../../api/analytics";
import { MetricCard } from "./../../components/analytics/MetricCard";
import { AnalyticsFilter } from "./../../components/analytics/AnalyticsFilter";
import { RecruitmentFunnel } from "./../../components/analytics/RecruitmentFunnel";
import { Briefcase, Users, UserCheck, Mail, TrendingUp } from "lucide-react";

export const EmployerAnalytics = () => {
  const [range, setRange] = useState("30d");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    getEmployerAnalyticsOverview(range)
      .then((res) => {
        if (isMounted && res?.success) {
          setData(res.data);
        }
      })
      .catch((err) => {
        if (isMounted) setError(err.message);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [range]);

  if (loading) {
    return (
      <div className="min-h-96 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 text-red-600 rounded-xl text-sm border border-red-200">
        Failed to load analytics: {error}
      </div>
    );
  }

  const { summary, funnel, jobPerformance = [] } = data || {};

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Recruitment Analytics</h1>
          <p className="text-sm text-gray-500 mt-1">
            Track hiring metrics, candidate flow, and performance across your jobs.
          </p>
        </div>
        <AnalyticsFilter selected={range} onChange={setRange} />
      </div>

      {/* High-Level Overview Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Active Jobs"
          value={summary?.activeJobs}
          subtitle={`Total Posted: ${summary?.totalJobs || 0}`}
          icon={Briefcase}
          color="blue"
        />
        <MetricCard
          title="Applications Received"
          value={summary?.applicationsInPeriod}
          subtitle={`Lifetime: ${summary?.totalApplications || 0}`}
          icon={Users}
          color="emerald"
        />
        <MetricCard
          title="Shortlisted Candidates"
          value={summary?.shortlisted}
          icon={UserCheck}
          color="purple"
        />
        <MetricCard
          title="Interviews Invited"
          value={summary?.invited}
          icon={Mail}
          color="amber"
        />
      </div>

      {/* Funnel & Conversion Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <RecruitmentFunnel funnel={funnel} />
        </div>

        {/* Job Performance Table */}
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl p-6 shadow-2xs">
          <h3 className="text-sm font-bold text-gray-900 mb-4">Job Listing Performance</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 font-semibold border-b border-gray-100">
                <tr>
                  <th className="py-3 px-3">Job Title</th>
                  <th className="py-3 px-3">Views</th>
                  <th className="py-3 px-3">Applications</th>
                  <th className="py-3 px-3">Conversion Rate</th>
                  <th className="py-3 px-3">Shortlisted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-700">
                {jobPerformance.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-6 text-gray-400">
                      No jobs created in this period.
                    </td>
                  </tr>
                ) : (
                  jobPerformance.map((job) => (
                    <tr key={job._id} className="hover:bg-gray-50/50">
                      <td className="py-3 px-3 font-medium text-gray-900">{job.title}</td>
                      <td className="py-3 px-3">{job.views}</td>
                      <td className="py-3 px-3 font-semibold">{job.applications}</td>
                      <td className="py-3 px-3">
                        <span className="inline-flex items-center gap-1 text-emerald-600 font-medium">
                          <TrendingUp size={12} />
                          {Number(job.applicationRate || 0).toFixed(1)}%
                        </span>
                      </td>
                      <td className="py-3 px-3">{job.shortlisted}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployerAnalytics;