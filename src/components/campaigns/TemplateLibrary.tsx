import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Search,
  Plus,
  Eye,
  FileText,
  Loader,
  ExternalLink,
  MessageSquare,
  CreditCard,
  Package,
  Star,
  AlertCircle,
  Building2,
  Filter,
  X,
} from 'lucide-react';
import {
  fetchTemplates,
  fetchFilterOptions,
  setFilters,
  clearFilters,
  setSelectedTemplate,
  createTemplateFromLibrary,
  selectTemplates,
  selectTemplateLibraryLoading,
  selectTemplateLibraryCreating,
  selectFilterOptions,
  selectTemplateLibraryFilters,
  selectSelectedTemplate,
  selectTemplateLibraryPagination,
  clearError,
} from '@/redux/templateLibrarySlice';

function TemplateLibrary() {
  const dispatch = useDispatch();
  const templates = useSelector(selectTemplates) || [];
  const loading = useSelector(selectTemplateLibraryLoading);
  const creating = useSelector(selectTemplateLibraryCreating);
  const filterOptions = useSelector(selectFilterOptions);
  const filters = useSelector(selectTemplateLibraryFilters);
  const selectedTemplate = useSelector(selectSelectedTemplate);
  const pagination = useSelector(selectTemplateLibraryPagination);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState(null);

  // Category counts - these would come from API in real implementation
  const getCategoryCounts = () => {
    const counts = {};
    templates.forEach((template) => {
      counts[template.category] = (counts[template.category] || 0) + 1;
    });
    return counts;
  };

  const categoryCounts = getCategoryCounts();
  const totalTemplates = templates.length;

  useEffect(() => {
    // Fetch templates and filter options on component mount
    dispatch(fetchTemplates() as any);
    dispatch(fetchFilterOptions() as any);

    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  useEffect(() => {
    // Debounced search
    const delayedSearch = setTimeout(() => {
      if (searchTerm !== filters.search) {
        dispatch(setFilters({ search: searchTerm }));
        dispatch(
          fetchTemplates({
            search: searchTerm,
            topic: selectedTopic,
            industry: selectedIndustry,
            page: 1,
          }) as any
        );
      }
    }, 300);

    return () => clearTimeout(delayedSearch);
  }, [searchTerm, dispatch]);

  useEffect(() => {
    // Fetch templates when filters change
    dispatch(
      fetchTemplates({
        search: searchTerm,
        topic: selectedTopic,
        industry: selectedIndustry,
        page: pagination.currentPage,
      }) as any
    );
  }, [selectedTopic, selectedIndustry, pagination.currentPage, dispatch]);

  const getTopicIcon = (topic) => {
    switch (topic) {
      case 'PAYMENTS':
        return <CreditCard className="w-4 h-4" />;
      case 'ORDER_MANAGEMENT':
        return <Package className="w-4 h-4" />;
      case 'ACCOUNT_UPDATE':
        return <AlertCircle className="w-4 h-4" />;
      case 'CUSTOMER_FEEDBACK':
        return <Star className="w-4 h-4" />;
      default:
        return <MessageSquare className="w-4 h-4" />;
    }
  };

  const getTopicColor = (topic) => {
    switch (topic) {
      case 'PAYMENTS':
        return 'bg-green-100 text-green-700';
      case 'ORDER_MANAGEMENT':
        return 'bg-blue-100 text-blue-700';
      case 'ACCOUNT_UPDATE':
        return 'bg-orange-100 text-orange-700';
      case 'CUSTOMER_FEEDBACK':
        return 'bg-purple-100 text-purple-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'UTILITY':
        return 'bg-blue-100 text-blue-700';
      case 'MARKETING':
        return 'bg-green-100 text-green-700';
      case 'AUTHENTICATION':
        return 'bg-purple-100 text-purple-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const handleTemplatePreview = (template) => {
    setPreviewTemplate(template);
    setShowPreview(true);
    dispatch(setSelectedTemplate(template));
  };

  const handleUseTemplate = async (template) => {
    try {
      await dispatch(
        createTemplateFromLibrary({
          name: `my_${template.name}`,
          language: template.language,
          category: template.category,
          library_template_name: template.name,
          library_template_button_inputs: template.buttons?.map((btn) => ({
            type: btn.type,
            ...(btn.type === 'URL' && { url: { base_url: btn.url } }),
            ...(btn.type === 'PHONE_NUMBER' && {
              phone_number: btn.phone_number,
            }),
          })),
        }) as any
      );
      alert('Template added to your templates successfully!');
    } catch (error) {
      alert('Error adding template. Please try again.');
    }
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setSelectedTopic('');
    setSelectedIndustry('');
    dispatch(clearFilters());
    dispatch(fetchTemplates() as any);
  };

  const renderTemplateCard = (template) => (
    <Card
      key={template.id}
      className="border border-gray-200 hover:shadow-lg transition-all duration-200 hover:border-blue-300"
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center space-x-2">
            {template.topic && getTopicIcon(template.topic)}
            <span
              className={`px-2 py-1 rounded text-xs font-medium ${getCategoryColor(
                template.category
              )}`}
            >
              {template.category}
            </span>
            {template.topic && (
              <span
                className={`px-2 py-1 rounded text-xs font-medium ${getTopicColor(
                  template.topic
                )}`}
              >
                {template.topic.replace('_', ' ')}
              </span>
            )}
          </div>
          <div className="flex space-x-1">
            <Button
              onClick={() => handleTemplatePreview(template)}
              variant="ghost"
              size="sm"
              className="p-1.5 h-auto"
              title="Preview Template"
            >
              <Eye className="w-4 h-4 text-gray-500" />
            </Button>
          </div>
        </div>

        <h3 className="font-semibold text-gray-900 mb-2">
          {template.name.replace(/_/g, ' ')}
        </h3>

        {template.header && (
          <div className="text-sm font-medium text-gray-800 mb-2">
            {template.header}
          </div>
        )}

        <div className="text-sm text-gray-600 mb-3 line-clamp-4">
          {template.body?.substring(0, 150)}...
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {template.industry?.map((ind) => (
              <span
                key={ind}
                className="flex items-center space-x-1 text-xs text-gray-500"
              >
                <Building2 className="w-3 h-3" />
                <span>{ind.replace('_', ' ')}</span>
              </span>
            ))}
          </div>

          <Button
            onClick={() => handleUseTemplate(template)}
            disabled={creating}
            size="sm"
            className="text-xs"
          >
            {creating ? (
              <Loader className="w-3 h-3 animate-spin mr-1" />
            ) : (
              <Plus className="w-3 h-3 mr-1" />
            )}
            Use sample
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  const TemplatePreview = () => {
    if (!showPreview || !previewTemplate) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-card rounded-xl shadow-2xl max-w-lg w-full mx-4 max-h-[80vh] overflow-y-auto border border-border">
          <div className="flex items-center justify-between p-4 border-b border-border">
            <h3 className="text-lg font-semibold text-card-foreground">
              Template Preview
            </h3>
            <Button
              onClick={() => setShowPreview(false)}
              variant="ghost"
              size="sm"
              className="p-1 hover:bg-accent"
            >
              <X className="w-5 h-5 text-muted-foreground" />
            </Button>
          </div>

          <div className="p-4">
            <div className="bg-accent/50 rounded-lg p-4 mb-4">
              <div className="bg-card rounded-lg p-3 shadow-sm border border-border">
                {previewTemplate.header && (
                  <div className="font-semibold text-card-foreground mb-2">
                    {previewTemplate.header}
                  </div>
                )}

                <div className="text-card-foreground mb-3 whitespace-pre-wrap">
                  {previewTemplate.body}
                </div>

                {previewTemplate.buttons &&
                  previewTemplate.buttons.length > 0 && (
                    <div className="space-y-2">
                      {previewTemplate.buttons.map((btn, idx) => (
                        <Button
                          key={idx}
                          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                          variant="outline"
                          size="sm"
                        >
                          {btn.type === 'URL' && (
                            <ExternalLink className="w-4 h-4 mr-2" />
                          )}
                          {btn.text}
                        </Button>
                      ))}
                    </div>
                  )}
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <h4 className="font-medium text-card-foreground mb-2">
                  Template Details
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="text-card-foreground">
                    <strong>Name:</strong> {previewTemplate.name}
                  </div>
                  <div className="text-card-foreground">
                    <strong>Category:</strong> {previewTemplate.category}
                  </div>
                  <div className="text-card-foreground">
                    <strong>Language:</strong> {previewTemplate.language}
                  </div>
                  {previewTemplate.topic && (
                    <div className="text-card-foreground">
                      <strong>Topic:</strong>{' '}
                      {previewTemplate.topic.replace('_', ' ')}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex space-x-3 p-4 border-t border-border">
            <Button
              onClick={() => {
                handleUseTemplate(previewTemplate);
                setShowPreview(false);
              }}
              disabled={creating}
              className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              {creating ? (
                <>
                  <Loader className="w-4 h-4 animate-spin mr-2" />
                  Creating...
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 mr-2" />
                  Use Template
                </>
              )}
            </Button>
            <Button
              onClick={() => setShowPreview(false)}
              variant="outline"
              className="border-border hover:bg-accent text-foreground"
            >
              Cancel
            </Button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen p-6 bg-gray-50">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <div className="flex gap-3 items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-primary p-3 rounded-xl">
                <FileText className="h-8 w-8 text-primary-foreground" />
              </div>
              <div className="flex flex-col gap-1">
                <h1 className="text-3xl font-bold text-foreground">
                  Template Library
                </h1>
                <p className="text-muted-foreground">
                  Select or create your template and submit it for WhatsApp
                  approval. All templates must adhere to{' '}
                  <a href="#" className="text-green-600 underline">
                    WhatsApp's guidelines
                  </a>
                  .
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex items-center gap-2">
                <Eye className="w-4 h-4" />
                Watch Tutorial
              </Button>
              <Button className="bg-green-600 hover:bg-green-700 flex items-center gap-2">
                <Plus className="w-4 h-4" />
                New Template Message
              </Button>
            </div>
          </div>
        </div>

        {/* Filters */}
        <Card className="border-0 bg-white shadow-sm">
          <CardContent className="p-6">
            <div className="flex flex-wrap gap-4 items-center">
              {/* Category Filter Tabs */}
              <div className="flex gap-2">
                <Button
                  onClick={() => setSelectedCategory('')}
                  variant={selectedCategory === '' ? 'default' : 'outline'}
                  size="sm"
                  className="relative"
                >
                  All
                  <Badge variant="secondary" className="ml-2 text-xs">
                    {totalTemplates}
                  </Badge>
                </Button>
                {filterOptions?.industries?.map((industry) => (
                  <Button
                    key={industry.value}
                    onClick={() =>
                      setSelectedIndustry(
                        industry.value === selectedIndustry
                          ? ''
                          : industry.value
                      )
                    }
                    variant={
                      selectedIndustry === industry.value
                        ? 'default'
                        : 'outline'
                    }
                    size="sm"
                    className="relative"
                  >
                    {industry.label}
                    <Badge variant="secondary" className="ml-2 text-xs">
                      {categoryCounts[industry.value] || 0}
                    </Badge>
                  </Button>
                ))}
              </div>

              {/* Search */}
              <div className="flex gap-2 ml-auto">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-64"
                  />
                </div>

                {/* Additional Filters */}
                {filterOptions?.topics && (
                  <select
                    value={selectedTopic}
                    onChange={(e) => setSelectedTopic(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-md text-sm"
                  >
                    <option value="">All Topics</option>
                    {filterOptions.topics.map((topic) => (
                      <option key={topic.value} value={topic.value}>
                        {topic.label}
                      </option>
                    ))}
                  </select>
                )}

                {(searchTerm || selectedTopic || selectedIndustry) && (
                  <Button
                    onClick={handleClearFilters}
                    variant="outline"
                    size="sm"
                  >
                    <X className="w-4 h-4 mr-1" />
                    Clear
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Templates Grid */}
        <div className="space-y-4">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <Loader className="w-8 h-8 text-blue-500 animate-spin" />
              <span className="ml-3 text-gray-600">Loading templates...</span>
            </div>
          ) : templates.length === 0 ? (
            <Card className="border-0 bg-white">
              <CardContent className="text-center py-12">
                <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p className="text-gray-500">
                  No templates found matching your criteria.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {templates.map(renderTemplateCard)}
            </div>
          )}
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex justify-center space-x-2">
            <Button
              onClick={() =>
                dispatch(
                  fetchTemplates({ page: pagination.currentPage - 1 }) as any
                )
              }
              disabled={pagination.currentPage === 1}
              variant="outline"
              size="sm"
            >
              Previous
            </Button>

            <span className="flex items-center px-4 text-sm text-gray-600">
              Page {pagination.currentPage} of {pagination.totalPages}
            </span>

            <Button
              onClick={() =>
                dispatch(
                  fetchTemplates({ page: pagination.currentPage + 1 }) as any
                )
              }
              disabled={!pagination.hasMore}
              variant="outline"
              size="sm"
            >
              Next
            </Button>
          </div>
        )}
      </div>

      {showPreview && <TemplatePreview />}
    </div>
  );
}

export default TemplateLibrary;
