import React, { useState, useMemo, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import TemplateModalPreview from './TemplateModalPreview';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  createColumnHelper,
  getSortedRowModel,
  getFilteredRowModel,
  SortingState,
  ColumnFiltersState,
  ColumnDef,
} from '@tanstack/react-table';
import {
  Copy,
  Eye,
  MoreHorizontal,
  ArrowUpDown,
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Edit,
  Trash2,
  MessageSquare,
  Clock,
  Download,
  RefreshCw,
  MessageCircle,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import {
  Template,
  deleteTemplate,
  fetchTemplates,
  selectDeleteLoading,
  selectTemplates,
  selectTemplatesLoading,
  selectTemplatesPagination,
} from '@/redux/templateSlice';
import TemplatePreview from './TemplatePreview';

interface TemplateTableProps {
  onRefresh?: () => void;
  onCopy?: (template: Template) => void;
  onView?: (template: Template) => void;
  onEdit?: (template: Template) => void;
  onDelete?: (template: Template) => void;
  onDownload?: (template: Template) => void;
}

const TemplateTable: React.FC<TemplateTableProps> = ({
  onRefresh,
  onCopy,
  onView,
  onEdit,
  onDelete,
  onDownload,
}) => {
  const dispatch = useDispatch();

  // Redux selectors
  const templates = useSelector(selectTemplates);
  const loading = useSelector(selectTemplatesLoading);
  const deleteLoading = useSelector(selectDeleteLoading);
  const pagination = useSelector(selectTemplatesPagination);

  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState('');

  // Server-side pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Preview Dialog State
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(
    null
  );

  // Delete Confirmation Dialog State
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState<Template | null>(
    null
  );

  // Load templates when component mounts or pagination changes
  useEffect(() => {
    console.log('Fetching templates with pagination:', {
      page: currentPage,
      per_page: pageSize,
    });
    dispatch(
      fetchTemplates({
        page: currentPage,
        per_page: pageSize,
      }) as any
    );
  }, [dispatch, currentPage, pageSize]);

  // Custom pagination handlers
  const handleFirstPage = () => {
    if (currentPage !== 1 && !loading) {
      setCurrentPage(1);
    }
  };

  const handlePreviousPage = () => {
    if (currentPage > 1 && !loading) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < (pagination.lastPage || 1) && !loading) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handleLastPage = () => {
    const lastPage = pagination.lastPage || 1;
    if (currentPage !== lastPage && !loading) {
      setCurrentPage(lastPage);
    }
  };

  // Handle page size change
  const handlePageSizeChange = (newPageSize: number) => {
    console.log('Changing page size to:', newPageSize);
    setPageSize(newPageSize);
    setCurrentPage(1); // Reset to first page when changing page size
    // The useEffect will automatically trigger with new pageSize
  };

  // Handle refresh
  const handleRefresh = () => {
    console.log('Refreshing templates...');
    dispatch(
      fetchTemplates({
        page: currentPage,
        per_page: pageSize,
      }) as any
    );
    if (onRefresh) {
      onRefresh();
    }
  };

  const getStatusColor = (status: string) => {
    switch (status?.toUpperCase()) {
      case 'APPROVED':
        return 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800';
      case 'PENDING':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800';
      case 'REJECTED':
        return 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800';
      case 'DRAFT':
        return 'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-900/20 dark:text-gray-400 dark:border-gray-800';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-900/20 dark:text-gray-400 dark:border-gray-800';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category?.toUpperCase()) {
      case 'MARKETING':
        return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800';
      case 'UTILITY':
        return 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-900/20 dark:text-purple-400 dark:border-purple-800';
      case 'AUTHENTICATION':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-900/20 dark:text-indigo-400 dark:border-indigo-800';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-900/20 dark:text-gray-400 dark:border-gray-800';
    }
  };

  const getLanguageDisplay = (language: string) => {
    const languageMap: { [key: string]: string } = {
      en: 'English',
      en_US: 'English (US)',
      hi: 'Hindi',
      es: 'Spanish',
      fr: 'French',
      de: 'German',
      pt: 'Portuguese',
      ar: 'Arabic',
    };
    return languageMap[language] || language?.toUpperCase();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const tableData = useMemo(() => {
    return templates.map((template) => ({
      ...template,
      displayName: template.name,
      displayCategory: template.category,
      displayStatus: template.status,
      displayLanguage: getLanguageDisplay(template.language),
      lastUpdated: formatDate(template.updated_at),
      componentCount: template.components?.length || 0,
      hasButtons:
        template.components?.some((comp) => comp.buttons?.length > 0) || false,
    }));
  }, [templates]);

  // Enhanced delete handler with confirmation
  const handleDeleteClick = (template: Template) => {
    setTemplateToDelete(template);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!templateToDelete) return;

    try {
      await dispatch(deleteTemplate(templateToDelete.id) as any);
      setDeleteDialogOpen(false);
      setTemplateToDelete(null);

      // Optional: Show success message
      console.log(`Template "${templateToDelete.name}" deleted successfully`);

      // Refresh the current page
      dispatch(
        fetchTemplates({
          page: currentPage,
          per_page: pageSize,
        }) as any
      );

      // Call custom onDelete callback if provided
      if (onDelete) {
        onDelete(templateToDelete);
      }
    } catch (error) {
      console.error('Failed to delete template:', error);
      // Optional: Show error message to user
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setTemplateToDelete(null);
  };

  const handleViewTemplate = (template: Template) => {
    setSelectedTemplate(template);
    setPreviewDialogOpen(true);
    if (onView) {
      onView(template);
    }
  };

  const columnHelper = createColumnHelper<
    Template & {
      displayName: string;
      displayCategory: string;
      displayStatus: string;
      displayLanguage: string;
      lastUpdated: string;
      componentCount: number;
      hasButtons: boolean;
    }
  >();

  const columns: ColumnDef<
    Template & {
      displayName: string;
      displayCategory: string;
      displayStatus: string;
      displayLanguage: string;
      lastUpdated: string;
      componentCount: number;
      hasButtons: boolean;
    }
  >[] = [
    columnHelper.accessor('displayName', {
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="h-auto p-0 font-semibold text-muted-foreground text-sm uppercase tracking-wide hover:bg-transparent hover:text-foreground"
        >
          Template Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const template = row.original;
        return (
          <div className="flex items-center space-x-3">
            <div className="flex flex-col">
              <span
                className="text-foreground font-medium cursor-pointer hover:text-primary transition-colors duration-200"
                onClick={() => handleViewTemplate(template)}
              >
                {template.name}
              </span>
              <span className="text-xs text-muted-foreground">
                ID: {template.wa_id}
              </span>
            </div>
          </div>
        );
      },
    }),
    columnHelper.accessor('displayCategory', {
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="h-auto p-0 font-semibold text-muted-foreground text-sm uppercase tracking-wide hover:bg-transparent hover:text-foreground"
        >
          Category
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const template = row.original;
        return (
          <Badge
            variant="outline"
            className={`${getCategoryColor(
              template.category
            )} border font-medium`}
          >
            {template.category}
          </Badge>
        );
      },
    }),
    columnHelper.accessor('displayStatus', {
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="h-auto p-0 font-semibold text-muted-foreground text-sm uppercase tracking-wide hover:bg-transparent hover:text-foreground"
        >
          Status
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const template = row.original;
        return (
          <div className="flex flex-col space-y-1">
            <Badge
              variant="outline"
              className={`${getStatusColor(
                template.status
              )} border font-medium w-fit`}
            >
              {template.status}
            </Badge>
            {template.componentCount > 0 && (
              <span className="text-xs text-muted-foreground">
                {template.componentCount} component
                {template.componentCount !== 1 ? 's' : ''}
              </span>
            )}
          </div>
        );
      },
    }),
    columnHelper.accessor('displayLanguage', {
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="h-auto p-0 font-semibold text-muted-foreground text-sm uppercase tracking-wide hover:bg-transparent hover:text-foreground"
        >
          Language
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const template = row.original;
        return (
          <div className="flex flex-col">
            <span className="text-foreground font-medium">
              {template.displayLanguage}
            </span>
            <span className="text-xs text-muted-foreground">
              {template.language}
            </span>
          </div>
        );
      },
    }),
    columnHelper.accessor('lastUpdated', {
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="h-auto p-0 font-semibold text-muted-foreground text-sm uppercase tracking-wide hover:bg-transparent hover:text-foreground"
        >
          Last Updated
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const template = row.original;
        const createdDate = formatDate(template.created_at);
        return (
          <div className="flex flex-col">
            <span className="text-muted-foreground text-sm">
              {template.lastUpdated}
            </span>
            <span className="text-xs text-muted-foreground/70">
              Created: {createdDate}
            </span>
          </div>
        );
      },
    }),
    columnHelper.display({
      id: 'actions',
      header: () => (
        <div className="text-right font-semibold text-muted-foreground text-sm uppercase tracking-wide">
          Actions
        </div>
      ),
      cell: ({ row }) => {
        const template = row.original;
        return (
          <div className="flex items-center justify-end space-x-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onCopy?.(template)}
              className="h-8 w-8 p-0 hover:bg-accent hover:scale-110 transition-all duration-200"
              title="Copy template"
            >
              <Copy className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleViewTemplate(template)}
              className="h-8 w-8 p-0 hover:bg-accent hover:scale-110 transition-all duration-200"
              title="View template"
            >
              <Eye className="w-4 h-4" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 hover:bg-accent hover:scale-110 transition-all duration-200"
                  title="More options"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-48 bg-popover border-border"
              >
                <DropdownMenuItem
                  onClick={() => handleViewTemplate(template)}
                  className="cursor-pointer text-popover-foreground hover:bg-accent"
                >
                  <Eye className="w-4 h-4 mr-2" />
                  View template
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onEdit?.(template)}
                  className="cursor-pointer text-popover-foreground hover:bg-accent"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit template
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onCopy?.(template)}
                  className="cursor-pointer text-popover-foreground hover:bg-accent"
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Duplicate template
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onDownload?.(template)}
                  className="cursor-pointer text-popover-foreground hover:bg-accent"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download template
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() =>
                    window.open(
                      `https://wa.me/?text=${encodeURIComponent(
                        'Template: ' + template.name
                      )}`,
                      '_blank'
                    )
                  }
                  className="cursor-pointer text-popover-foreground hover:bg-accent"
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Test on WhatsApp
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleDeleteClick(template)}
                  className="text-destructive focus:text-destructive cursor-pointer hover:bg-destructive/10"
                  disabled={deleteLoading}
                >
                  {deleteLoading && templateToDelete?.id === template.id ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4 mr-2" />
                  )}
                  Delete template
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
    }),
  ];

  const table = useReactTable({
    data: tableData,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    state: {
      sorting,
      columnFilters,
      globalFilter,
      pagination: {
        pageIndex: currentPage - 1, // TanStack Table uses 0-based indexing
        pageSize: pageSize,
      },
    },
    manualPagination: true,
    pageCount: pagination.lastPage || 1,
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search templates..."
              value={globalFilter ?? ''}
              onChange={(event) => setGlobalFilter(String(event.target.value))}
              className="pl-10 bg-background border-input text-foreground"
            />
          </div>
          {globalFilter && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setGlobalFilter('')}
              className="border-border hover:bg-accent"
            >
              Clear
            </Button>
          )}
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          disabled={loading}
          className="flex items-center space-x-2 border-border hover:bg-accent"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </Button>
      </div>

      <Card className="bg-card border-border">
        <div className="overflow-x-auto">
          {templates.length === 0 && !loading ? (
            /* Empty State */
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <MessageCircle className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium text-foreground mb-2">
                No templates found
              </h3>
              <p className="text-muted-foreground">
                {globalFilter
                  ? 'No templates match your search criteria.'
                  : 'Create your first WhatsApp template to get started.'}
              </p>
              {globalFilter && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setGlobalFilter('')}
                  className="mt-4 border-border hover:bg-accent"
                >
                  Clear search
                </Button>
              )}
            </div>
          ) : loading && templates.length === 0 ? (
            /* Loading State */
            <div className="text-center py-12">
              <RefreshCw className="w-8 h-8 animate-spin text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">
                Loading templates...
              </h3>
              <p className="text-muted-foreground">
                Please wait while we fetch your templates.
              </p>
            </div>
          ) : (
            /* TanStack Table */
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow
                    key={headerGroup.id}
                    className="bg-muted/30 border-border"
                  >
                    {headerGroup.headers.map((header) => (
                      <TableHead key={header.id} className="py-4 px-6">
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody className="divide-y divide-border">
                {table.getRowModel().rows?.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.id}
                      data-state={row.getIsSelected() && 'selected'}
                      className="hover:bg-muted/30 transition-all duration-200 border-border"
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id} className="py-4 px-6">
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow className="border-border">
                    <TableCell
                      colSpan={columns.length}
                      className="h-24 text-center"
                    >
                      <div className="flex flex-col items-center space-y-2">
                        <Search className="w-8 h-8 text-muted-foreground/50" />
                        <span className="text-muted-foreground">
                          No results found.
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setGlobalFilter('')}
                          className="border-border hover:bg-accent"
                        >
                          Clear search
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </div>

        {templates.length > 0 && (
          <div className="flex items-center justify-between space-x-2 py-4 px-6 border-t border-border">
            <div className="flex items-center space-x-4">
              <div className="text-sm text-muted-foreground">
                {table.getFilteredRowModel().rows.length === templates.length
                  ? `${templates.length} template${
                      templates.length === 1 ? '' : 's'
                    } on this page`
                  : `${table.getFilteredRowModel().rows.length} of ${
                      templates.length
                    } template${
                      templates.length === 1 ? '' : 's'
                    } on this page`}
              </div>
              <div className="text-xs text-muted-foreground">
                Total: {pagination.total || 0} templates
              </div>
              {table.getState().sorting.length > 0 && (
                <Badge
                  variant="outline"
                  className="text-xs border-border bg-muted/50"
                >
                  Sorted by:{' '}
                  {table
                    .getState()
                    .sorting.map(
                      (sort) => `${sort.id} (${sort.desc ? 'desc' : 'asc'})`
                    )
                    .join(', ')}
                </Badge>
              )}
              {(loading || deleteLoading) && (
                <Badge
                  variant="outline"
                  className="text-xs border-border bg-muted/50"
                >
                  <RefreshCw className="w-3 h-3 animate-spin mr-1" />
                  {deleteLoading ? 'Deleting...' : 'Refreshing...'}
                </Badge>
              )}
           
            </div>

            <div className="flex items-center space-x-2">
              <p className="text-sm font-medium text-foreground">
                Rows per page
              </p>
              <Select
                value={`${pageSize}`}
                onValueChange={(value) => handlePageSizeChange(Number(value))}
              >
                <SelectTrigger className="h-8 w-[70px] bg-background border-input">
                  <SelectValue placeholder={pageSize} />
                </SelectTrigger>
                <SelectContent side="top" className="bg-popover border-border">
                  {[5, 10, 20, 30, 40, 50].map((pageSizeOption) => (
                    <SelectItem
                      key={pageSizeOption}
                      value={`${pageSizeOption}`}
                      className="text-popover-foreground"
                    >
                      {pageSizeOption}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-6 lg:space-x-8">
              <div className="flex items-center space-x-2">
                <p className="text-sm font-medium text-foreground">
                  Page {currentPage} of {pagination.lastPage || 1}
                </p>
                <span className="text-sm text-muted-foreground">
                  ({pagination.total || templates.length} total items)
                </span>
              </div>

              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  className="hidden h-8 w-8 p-0 lg:flex border-border hover:bg-accent"
                  onClick={handleFirstPage}
                  disabled={currentPage === 1 || loading}
                >
                  <span className="sr-only">Go to first page</span>
                  <ChevronsLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  className="h-8 w-8 p-0 border-border hover:bg-accent"
                  onClick={handlePreviousPage}
                  disabled={currentPage === 1 || loading}
                >
                  <span className="sr-only">Go to previous page</span>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  className="h-8 w-8 p-0 border-border hover:bg-accent"
                  onClick={handleNextPage}
                  disabled={
                    currentPage === (pagination.lastPage || 1) || loading
                  }
                >
                  <span className="sr-only">Go to next page</span>
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  className="hidden h-8 w-8 p-0 lg:flex border-border hover:bg-accent"
                  onClick={handleLastPage}
                  disabled={
                    currentPage === (pagination.lastPage || 1) || loading
                  }
                >
                  <span className="sr-only">Go to last page</span>
                  <ChevronsRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </Card>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <div className="flex items-center space-x-2">
              <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <AlertDialogTitle className="text-foreground">
                  Delete Template
                </AlertDialogTitle>
                <AlertDialogDescription className="text-muted-foreground">
                  This action cannot be undone.
                </AlertDialogDescription>
              </div>
            </div>
          </AlertDialogHeader>

          {templateToDelete && (
            <div className="my-4 p-4 bg-muted/50 rounded-lg border border-border">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">
                    Template Name:
                  </span>
                  <span className="text-sm text-muted-foreground font-mono">
                    {templateToDelete.name}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">
                    Status:
                  </span>
                  <Badge
                    variant="outline"
                    className={`${getStatusColor(
                      templateToDelete.status
                    )} text-xs`}
                  >
                    {templateToDelete.status}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">
                    WhatsApp ID:
                  </span>
                  <span className="text-sm text-muted-foreground font-mono">
                    {templateToDelete.wa_id}
                  </span>
                </div>
              </div>
            </div>
          )}

          <AlertDialogDescription className="text-muted-foreground">
            Are you sure you want to delete this template? This will permanently
            remove the template from your account and it cannot be recovered.
            Any active campaigns using this template may be affected.
          </AlertDialogDescription>

          <AlertDialogFooter className="flex items-center space-x-2">
            <AlertDialogCancel
              onClick={handleDeleteCancel}
              disabled={deleteLoading}
              className="border-border hover:bg-accent"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={deleteLoading}
              className="bg-red-600 hover:bg-red-700 text-white border-red-600 hover:border-red-700"
            >
              {deleteLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Template
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={previewDialogOpen} onOpenChange={setPreviewDialogOpen}>
        <DialogContent className="max-w-5xl mt-10 w-[95vw] h-[85vh] p-0 bg-card overflow-hidden border-border">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-border bg-card">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-primary" />
              </div>
              <div>
                <DialogTitle className="text-xl font-semibold text-card-foreground">
                  Template Preview
                </DialogTitle>
                {selectedTemplate && (
                  <div className="flex items-center space-x-3 mt-1">
                    <span className="text-sm font-medium text-card-foreground">
                      {selectedTemplate.name}
                    </span>
                    <Badge
                      variant="outline"
                      className={`text-xs ${getCategoryColor(
                        selectedTemplate.category
                      )}`}
                    >
                      {selectedTemplate.category}
                    </Badge>
                    <Badge
                      variant="outline"
                      className={`text-xs ${getStatusColor(
                        selectedTemplate.status
                      )}`}
                    >
                      {selectedTemplate.status}
                    </Badge>
                  </div>
                )}
              </div>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPreviewDialogOpen(false)}
              className="text-muted-foreground hover:text-foreground hover:bg-accent"
            >
              ✕
            </Button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-hidden">
            {selectedTemplate && (
              <div className="h-full overflow-y-auto p-6">
                <TemplateModalPreview
                  template={{
                    name: selectedTemplate.name,
                    category: selectedTemplate.category,
                    language: selectedTemplate.language,
                    status: selectedTemplate.status,
                    components: selectedTemplate.components || [],
                  }}
                />
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-border bg-muted/50 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                {selectedTemplate && (
                  <>
                    <Clock className="w-4 h-4" />
                    <span>
                      Last updated: {formatDate(selectedTemplate.updated_at)}
                    </span>
                  </>
                )}
              </div>

              <div className="flex items-center space-x-3">
                <Button
                  variant="outline"
                  onClick={() => setPreviewDialogOpen(false)}
                  className="border-border hover:bg-accent"
                >
                  Close
                </Button>
                {selectedTemplate && (
                  <>
                    <Button
                      onClick={() => {
                        onEdit?.(selectedTemplate);
                        setPreviewDialogOpen(false);
                      }}
                      className="bg-primary hover:bg-primary/90 text-primary-foreground"
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      Edit Template
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        onCopy?.(selectedTemplate);
                        setPreviewDialogOpen(false);
                      }}
                      className="border-green-300 text-green-700 hover:bg-green-50"
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      Duplicate
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TemplateTable;
