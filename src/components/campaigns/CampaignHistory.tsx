import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Search,
  Calendar,
  Plus,
  Minus,
  Download,
  Eye,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Phone,
  ExternalLink,
  User,
  MapPin,
  MessageSquare,
  Clock,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  AlertTriangle,
  XCircle,
} from 'lucide-react';
import WarningComponent from '@/components/ui/warning';
import {
  fetchReports,
  setFilters,
  clearFilters,
  selectReports,
  selectReportsLoading,
  selectReportsError,
  selectReportsFilters,
  selectReportsPagination,
} from '@/redux/reportsSlice';

const CampaignHistory = () => {
  const dispatch = useDispatch();
  const reports = useSelector(selectReports);
  const isLoading = useSelector(selectReportsLoading);
  const error = useSelector(selectReportsError);
  const filters = useSelector(selectReportsFilters);
  const pagination = useSelector(selectReportsPagination);

  // Local state
  const [searchTerm, setSearchTerm] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [reportType, setReportType] = useState('all');
  const [expandedRows, setExpandedRows] = useState(new Set());
  const [showLogs, setShowLogs] = useState(false);
  const [logs, setLogs] = useState([
    {
      id: 1,
      type: 'success',
      title: 'Campaign Sent Successfully',
      message: 'Marketing Campaign #001 has been sent to 1,250 recipients',
      timestamp: '2025-01-24 10:30:15',
      campaignId: 'camp_001',
    },
    {
      id: 2,
      type: 'warning',
      title: 'Delivery Rate Alert',
      message:
        'Campaign #002 has a delivery rate below 85%. Consider reviewing your contact list.',
      timestamp: '2025-01-24 09:15:22',
      campaignId: 'camp_002',
    },
    {
      id: 3,
      type: 'error',
      title: 'Template Validation Failed',
      message:
        'Campaign #003 template contains invalid WhatsApp formatting. Please review and resubmit.',
      timestamp: '2025-01-24 08:45:10',
      campaignId: 'camp_003',
    },
  ]);

  useEffect(() => {
    dispatch(fetchReports({ page: 1 }));
  }, [dispatch]);

  useEffect(() => {
    setSearchTerm(filters.search || '');
    setFromDate(filters.from || '');
    setToDate(filters.to || '');
    setReportType(filters.type || 'all');
  }, [filters]);

  const handleSearch = () => {
    const newFilters = {
      search: searchTerm.trim(),
      from: fromDate,
      to: toDate,
      type: reportType === 'all' ? '' : reportType,
      page: 1,
    };
    dispatch(setFilters(newFilters));
    dispatch(fetchReports(newFilters));
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setFromDate('');
    setToDate('');
    setReportType('all');
    const clearedFilters = { search: '', from: '', to: '', type: '', page: 1 };
    dispatch(setFilters(clearedFilters));
    dispatch(fetchReports(clearedFilters));
  };

  const handlePageChange = (page) => {
    const newFilters = {
      ...filters,
      search: searchTerm.trim(),
      from: fromDate,
      to: toDate,
      type: reportType === 'all' ? '' : reportType,
      page,
    };
    dispatch(setFilters(newFilters));
    dispatch(fetchReports(newFilters));
  };

  const toggleRowExpansion = (id) => {
    const newSet = new Set(expandedRows);
    newSet.has(id) ? newSet.delete(id) : newSet.add(id);
    setExpandedRows(newSet);
  };

  const handleViewCampaign = (campaignId) => {
    console.log('Viewing campaign:', campaignId);
  };

  const handleDownloadReport = (reportId) => {
    console.log('Downloading report:', reportId);
  };

  const handleResendCampaign = (reportId) => {
    console.log('Resending campaign:', reportId);
  };

  const handleRetryAction = (logId) => {
    console.log('Retrying action for log:', logId);
  };

  const handleDismissLog = (logId) => {
    setLogs(logs.filter((log) => log.id !== logId));
  };

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString('en-GB');

  const formatTime = (dateString) =>
    new Date(dateString).toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

  const formatLogTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getMessagePreview = (report) => {
    const body = report.template?.components?.find((c) => c.type === 'BODY');
    return body?.text
      ? body.text.length > 80
        ? body.text.slice(0, 80) + '...'
        : body.text
      : 'No message content';
  };

  const getFullMessage = (report) =>
    report.template?.components?.find((c) => c.type === 'BODY')?.text ||
    'No message content';

  const getMediaImage = (report) =>
    report.template?.components?.find(
      (c) => c.type === 'HEADER' && c.format === 'IMAGE'
    )?.image_url;

  const getTemplateButtons = (report) => {
    const buttonComponent = report.template?.components?.find(
      (c) => c.type === 'BUTTONS'
    );
    return buttonComponent?.buttons || [];
  };

  const renderButton = (button) => {
    switch (button.type) {
      case 'PHONE_NUMBER':
        return (
          <Button
            key={button.id}
            variant="outline"
            size="sm"
            className="flex items-center gap-2 border-green-200 text-green-700 hover:bg-green-50"
            onClick={() => window.open(`tel:${button.number}`, '_self')}
          >
            <Phone className="h-4 w-4" />
            {button.text}
          </Button>
        );
      case 'URL':
        return (
          <Button
            key={button.id}
            variant="outline"
            size="sm"
            className="flex items-center gap-2 border-blue-200 text-blue-700 hover:bg-blue-50"
            onClick={() => window.open(button.url, '_blank')}
          >
            <ExternalLink className="h-4 w-4" />
            {button.text}
          </Button>
        );
      default:
        return (
          <Button
            key={button.id}
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
          >
            {button.text}
          </Button>
        );
    }
  };

  const getDeliveryRate = (report) => {
    const total = report.total || 0;
    const delivered = report.dlvd_count || 0;
    return total > 0 ? ((delivered / total) * 100).toFixed(1) : '0';
  };

  const getReadRate = (report) => {
    const delivered = report.dlvd_count || 0;
    const read = report.read_count || 0;
    return delivered > 0 ? ((read / delivered) * 100).toFixed(1) : '0';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">
            Official Message History
          </h1>
          <Button
            onClick={() => setShowLogs(!showLogs)}
            variant="outline"
            className="border-gray-300 hover:bg-gray-50"
          >
            <AlertCircle className="h-4 w-4 mr-2" />
            {showLogs ? 'Hide' : 'Show'} Logs
            {logs.length > 0 && (
              <span className="ml-2 bg-red-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] h-5 flex items-center justify-center">
                {logs.length}
              </span>
            )}
          </Button>
        </div>

        {showLogs && (
          <Card className="shadow-sm border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">
                  System Logs
                </h2>
                <Button
                  onClick={() => setLogs([])}
                  variant="ghost"
                  size="sm"
                  className="text-gray-500 hover:text-gray-700"
                >
                  Clear All
                </Button>
              </div>

              {logs.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <AlertCircle className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                  <p>No logs to display</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {logs.map((log) => (
                    <WarningComponent
                      key={log.id}
                      type={log.type}
                      title={log.title}
                      message={log.message}
                      size="sm"
                      dismissible
                      onClose={() => handleDismissLog(log.id)}
                      actions={
                        log.type === 'error' || log.type === 'warning'
                          ? [
                              {
                                label: 'Retry',
                                onClick: () => handleRetryAction(log.id),
                                icon: RefreshCw,
                                variant: 'outline',
                                className: 'text-xs',
                              },
                              ...(log.campaignId
                                ? [
                                    {
                                      label: 'View Campaign',
                                      onClick: () =>
                                        handleViewCampaign(log.campaignId),
                                      icon: Eye,
                                      variant: 'ghost',
                                      className: 'text-xs',
                                    },
                                  ]
                                : []),
                            ]
                          : log.campaignId
                          ? [
                              {
                                label: 'View Campaign',
                                onClick: () =>
                                  handleViewCampaign(log.campaignId),
                                icon: Eye,
                                variant: 'ghost',
                                className: 'text-xs',
                              },
                            ]
                          : []
                      }
                      description={`${formatLogTimestamp(log.timestamp)}${
                        log.campaignId ? ` • Campaign: ${log.campaignId}` : ''
                      }`}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Filters */}
        <Card className="shadow-sm border-0">
          <CardContent className="p-6 space-y-4">
            <div className="grid md:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-gray-700">
                  Search
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search by number/message"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 border-gray-200 focus:border-green-500 focus:ring-green-500"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-gray-700">
                  Type
                </label>
                <Select value={reportType} onValueChange={setReportType}>
                  <SelectTrigger className="border-gray-200 focus:border-green-500 focus:ring-green-500">
                    <SelectValue placeholder="All Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="web">Web</SelectItem>
                    <SelectItem value="api">API</SelectItem>
                    <SelectItem value="chatbot">Chatbot</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-gray-700">
                  From
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className="pl-10 border-gray-200 focus:border-green-500 focus:ring-green-500"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-gray-700">To</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className="pl-10 border-gray-200 focus:border-green-500 focus:ring-green-500"
                  />
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={handleSearch}
                disabled={isLoading}
                className="bg-green-600 hover:bg-green-700 text-white shadow-sm"
              >
                {isLoading ? 'Searching...' : 'Search'}
              </Button>
              <Button
                variant="outline"
                onClick={handleClearFilters}
                className="border-gray-300 hover:bg-gray-50"
              >
                Clear Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Error */}
        {error && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="p-4 text-red-700 text-sm">
              {error}
            </CardContent>
          </Card>
        )}

        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="w-full p-4">
            <Table className="w-full table-fixed">
              <TableHeader>
                <TableRow className="border-0 hover:bg-transparent">
                  <TableHead className="text-gray-700 font-semibold text-xs uppercase tracking-wider py-3 px-2 bg-transparent border-0 w-[4%]"></TableHead>
                  <TableHead className="text-gray-700 font-semibold text-xs uppercase tracking-wider py-3 px-2 bg-transparent border-0 w-[16%]">
                    Campaign
                  </TableHead>
                  <TableHead className="text-gray-700 font-semibold text-xs uppercase tracking-wider py-3 px-2 bg-transparent border-0 text-center w-[6%]">
                    Total
                  </TableHead>
                  <TableHead className="text-gray-700 font-semibold text-xs uppercase tracking-wider py-3 px-2 bg-transparent border-0 w-[24%]">
                    Message
                  </TableHead>
                  <TableHead className="text-gray-700 font-semibold text-xs uppercase tracking-wider py-3 px-2 bg-transparent border-0 w-[10%]">
                    Date
                  </TableHead>
                  <TableHead className="text-gray-700 font-semibold text-xs uppercase tracking-wider py-3 px-2 bg-transparent border-0 text-center w-[6%]">
                    Sent
                  </TableHead>
                  <TableHead className="text-gray-700 font-semibold text-xs uppercase tracking-wider py-3 px-2 bg-transparent border-0 text-center w-[6%]">
                    Read
                  </TableHead>
                  <TableHead className="text-gray-700 font-semibold text-xs uppercase tracking-wider py-3 px-2 bg-transparent border-0 text-center w-[6%]">
                    DLVD
                  </TableHead>
                  <TableHead className="text-gray-700 font-semibold text-xs uppercase tracking-wider py-3 px-2 bg-transparent border-0 text-center w-[6%]">
                    Failed
                  </TableHead>
                  <TableHead className="text-gray-700 font-semibold text-xs uppercase tracking-wider py-3 px-2 bg-transparent border-0 text-center w-[6%]">
                    Pending
                  </TableHead>
                  <TableHead className="text-gray-700 font-semibold text-xs uppercase tracking-wider py-3 px-2 bg-transparent border-0 text-center w-[10%]">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow className="border-0">
                    <TableCell colSpan={11} className="h-32 border-0">
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
                        <span className="ml-2 text-gray-600">Loading...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : reports?.length === 0 ? (
                  <TableRow className="border-0">
                    <TableCell
                      colSpan={11}
                      className="h-32 text-center text-gray-500 border-0"
                    >
                      No reports found
                    </TableCell>
                  </TableRow>
                ) : (
                  reports?.map((report, index) => (
                    <React.Fragment key={report.id}>
                      {/* Main Row */}
                      <TableRow
                        className={`hover:bg-gray-50 border-0 ${
                          index !== reports.length - 1
                            ? 'border-b border-gray-100'
                            : ''
                        }`}
                      >
                        <TableCell className="py-3 px-2 border-0 w-[4%]">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleRowExpansion(report.id)}
                            className="h-6 w-6 p-0 rounded-full bg-green-100 text-green-600 hover:bg-green-200 border-0"
                          >
                            {expandedRows.has(report.id) ? (
                              <Minus className="h-3 w-3" />
                            ) : (
                              <Plus className="h-3 w-3" />
                            )}
                          </Button>
                        </TableCell>
                        <TableCell className="py-3 px-2 border-0 w-[16%]">
                          <div className="font-medium text-gray-900 text-sm truncate">
                            {report.template?.name ||
                              report.campname ||
                              'No template'}
                          </div>
                        </TableCell>
                        <TableCell className="py-3 px-2 text-center border-0 w-[6%]">
                          <span className="font-medium text-gray-900 text-sm">
                            {report.total}
                          </span>
                        </TableCell>
                        <TableCell className="py-3 px-2 border-0 w-[24%]">
                          <div className="text-gray-700 text-sm truncate">
                            {getMessagePreview(report)}
                          </div>
                        </TableCell>
                        <TableCell className="py-3 px-2 border-0 w-[10%]">
                          <div className="text-gray-900 font-medium text-xs">
                            {formatDate(report.created_at)}
                          </div>
                          <div className="text-gray-500 text-xs">
                            {formatTime(report.created_at)}
                          </div>
                        </TableCell>
                        <TableCell className="py-3 px-2 text-center border-0 w-[6%]">
                          <span className="font-medium text-gray-900 text-sm">
                            {report.sent_count}
                          </span>
                        </TableCell>
                        <TableCell className="py-3 px-2 text-center border-0 w-[6%]">
                          <span className="font-medium text-gray-900 text-sm">
                            {report.read_count}
                          </span>
                        </TableCell>
                        <TableCell className="py-3 px-2 text-center border-0 w-[6%]">
                          <span className="font-medium text-gray-900 text-sm">
                            {report.dlvd_count}
                          </span>
                        </TableCell>
                        <TableCell className="py-3 px-2 text-center border-0 w-[6%]">
                          <span className="font-medium text-gray-900 text-sm">
                            {report.failed_count}
                          </span>
                        </TableCell>
                        <TableCell className="py-3 px-2 text-center border-0 w-[6%]">
                          <span className="font-medium text-gray-900 text-sm">
                            {report.other_count}
                          </span>
                        </TableCell>
                        <TableCell className="py-3 px-2 border-0 w-[10%]">
                          <div className="flex gap-1 justify-center">
                            <Button
                              size="sm"
                              className="bg-green-600 hover:bg-green-700 text-white shadow-sm text-xs px-1 h-6"
                              onClick={() => handleDownloadReport(report.id)}
                            >
                              <Download className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-blue-200 text-blue-600 hover:bg-blue-50 text-xs px-1 h-6"
                              onClick={() => handleViewCampaign(report.id)}
                            >
                              <Eye className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              className="bg-green-600 hover:bg-green-700 text-white shadow-sm text-xs px-1 h-6"
                              onClick={() => handleResendCampaign(report.id)}
                            >
                              <RotateCcw className="h-3 w-3" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>

                      {/* Expanded Row */}
                      {expandedRows.has(report.id) && (
                        <TableRow className="border-0">
                          <TableCell
                            colSpan={11}
                            className="p-0 bg-gray-50 border-0"
                          >
                            <div className="p-6 space-y-6">
                              {/* Campaign Stats */}
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {/* Performance Metrics */}
                                <Card className="bg-white shadow-sm border-gray-200">
                                  <CardContent className="p-4">
                                    <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                                      <CheckCircle2 className="h-4 w-4 mr-2 text-green-500" />
                                      Performance Metrics
                                    </h4>
                                    <div className="space-y-2 text-sm">
                                      <div className="flex justify-between">
                                        <span className="text-gray-600">
                                          Delivery Rate:
                                        </span>
                                        <span className="font-medium text-green-600">
                                          {getDeliveryRate(report)}%
                                        </span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span className="text-gray-600">
                                          Read Rate:
                                        </span>
                                        <span className="font-medium text-blue-600">
                                          {getReadRate(report)}%
                                        </span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span className="text-gray-600">
                                          Total Recipients:
                                        </span>
                                        <span className="font-medium">
                                          {report.total}
                                        </span>
                                      </div>
                                    </div>
                                  </CardContent>
                                </Card>

                                {/* Campaign Info */}
                                <Card className="bg-white shadow-sm border-gray-200">
                                  <CardContent className="p-4">
                                    <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                                      <User className="h-4 w-4 mr-2 text-blue-500" />
                                      Campaign Info
                                    </h4>
                                    <div className="space-y-2 text-sm">
                                      <div className="flex justify-between">
                                        <span className="text-gray-600">
                                          Campaign ID:
                                        </span>
                                        <span className="font-medium">
                                          {report.id}
                                        </span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span className="text-gray-600">
                                          User:
                                        </span>
                                        <span className="font-medium">
                                          {report.user?.name || 'N/A'}
                                        </span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span className="text-gray-600">
                                          Country:
                                        </span>
                                        <span className="font-medium flex items-center">
                                          <MapPin className="h-3 w-3 mr-1" />
                                          {report.country?.name || 'N/A'}
                                        </span>
                                      </div>
                                    </div>
                                  </CardContent>
                                </Card>

                                {/* Status */}
                                <Card className="bg-white shadow-sm border-gray-200">
                                  <CardContent className="p-4">
                                    <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                                      <Clock className="h-4 w-4 mr-2 text-orange-500" />
                                      Status & Timing
                                    </h4>
                                    <div className="space-y-2 text-sm">
                                      <div className="flex justify-between">
                                        <span className="text-gray-600">
                                          Status:
                                        </span>
                                        <span
                                          className={`font-medium px-2 py-1 rounded-full text-xs ${
                                            report.status === '1'
                                              ? 'bg-green-100 text-green-700'
                                              : 'bg-yellow-100 text-yellow-700'
                                          }`}
                                        >
                                          {report.status === '1'
                                            ? 'Completed'
                                            : 'Pending'}
                                        </span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span className="text-gray-600">
                                          Created:
                                        </span>
                                        <span className="font-medium">
                                          {formatDate(report.created_at)}
                                        </span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span className="text-gray-600">
                                          Updated:
                                        </span>
                                        <span className="font-medium">
                                          {formatDate(report.updated_at)}
                                        </span>
                                      </div>
                                    </div>
                                  </CardContent>
                                </Card>
                              </div>

                              {/* Message Section */}
                              <div>
                                <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                                  <MessageSquare className="h-5 w-5 mr-2 text-purple-500" />
                                  Message Content
                                </h4>
                                <Card className="bg-white shadow-sm border-gray-200">
                                  <CardContent className="p-4">
                                    <div className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                                      {getFullMessage(report)}
                                    </div>
                                  </CardContent>
                                </Card>
                              </div>

                              {/* Template Buttons */}
                              {getTemplateButtons(report).length > 0 && (
                                <div>
                                  <h4 className="text-lg font-semibold text-gray-900 mb-3">
                                    Template Buttons
                                  </h4>
                                  <div className="flex flex-wrap gap-3">
                                    {getTemplateButtons(report).map(
                                      renderButton
                                    )}
                                  </div>
                                </div>
                              )}

                              {/* Media Section */}
                              {getMediaImage(report) && (
                                <div>
                                  <h4 className="text-lg font-semibold text-gray-900 mb-3">
                                    Media Content
                                  </h4>
                                  <div className="flex gap-4">
                                    <Card className="w-48 h-32 shadow-sm border-gray-200">
                                      <CardContent className="p-0 h-full rounded-lg overflow-hidden">
                                        <img
                                          src={getMediaImage(report)}
                                          alt="Campaign Media"
                                          className="w-full h-full object-cover"
                                        />
                                      </CardContent>
                                    </Card>
                                  </div>
                                </div>
                              )}

                              {/* Detailed Analytics */}
                              <div>
                                <h4 className="text-lg font-semibold text-gray-900 mb-3">
                                  Detailed Analytics
                                </h4>
                                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                                    <div className="text-2xl font-bold text-blue-600">
                                      {report.sent_count}
                                    </div>
                                    <div className="text-sm text-blue-700">
                                      Messages Sent
                                    </div>
                                  </div>
                                  <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                                    <div className="text-2xl font-bold text-green-600">
                                      {report.dlvd_count}
                                    </div>
                                    <div className="text-sm text-green-700">
                                      Delivered
                                    </div>
                                  </div>
                                  <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                                    <div className="text-2xl font-bold text-purple-600">
                                      {report.read_count}
                                    </div>
                                    <div className="text-sm text-purple-700">
                                      Read
                                    </div>
                                  </div>
                                  <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                                    <div className="text-2xl font-bold text-red-600">
                                      {report.failed_count}
                                    </div>
                                    <div className="text-sm text-red-700">
                                      Failed
                                    </div>
                                  </div>
                                  <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                                    <div className="text-2xl font-bold text-yellow-600">
                                      {report.other_count}
                                    </div>
                                    <div className="text-sm text-yellow-700">
                                      Pending
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </React.Fragment>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Pagination */}
        {pagination?.lastPage > 1 && (
          <Card className="shadow-sm border-0">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-700">
                  Showing{' '}
                  {(pagination.currentPage - 1) * pagination.perPage + 1} to{' '}
                  {Math.min(
                    pagination.currentPage * pagination.perPage,
                    pagination.total
                  )}{' '}
                  of {pagination.total} results
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    onClick={() => handlePageChange(pagination.currentPage - 1)}
                    disabled={pagination.currentPage <= 1}
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-1 border-gray-300 hover:bg-gray-50"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>

                  <div className="flex gap-1">
                    {Array.from(
                      { length: Math.min(5, pagination.lastPage) },
                      (_, i) => {
                        const startPage = Math.max(
                          1,
                          pagination.currentPage - 2
                        );
                        const page = startPage + i;

                        if (page <= pagination.lastPage) {
                          return (
                            <Button
                              key={page}
                              onClick={() => handlePageChange(page)}
                              variant={
                                page === pagination.currentPage
                                  ? 'default'
                                  : 'outline'
                              }
                              size="sm"
                              className={`w-8 h-8 p-0 ${
                                page === pagination.currentPage
                                  ? 'bg-green-600 hover:bg-green-700 text-white'
                                  : 'border-gray-300 hover:bg-gray-50'
                              }`}
                            >
                              {page}
                            </Button>
                          );
                        }
                        return null;
                      }
                    )}
                  </div>

                  <Button
                    onClick={() => handlePageChange(pagination.currentPage + 1)}
                    disabled={pagination.currentPage >= pagination.lastPage}
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-1 border-gray-300 hover:bg-gray-50"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default CampaignHistory;
