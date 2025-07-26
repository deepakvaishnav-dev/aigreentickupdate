import React, { useState, useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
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
} from '@/components/ui/dialog';
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  createColumnHelper,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  SortingState,
  ColumnFiltersState,
  PaginationState,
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
  Download,
  RefreshCw,
  MessageCircle,
} from 'lucide-react';
import { Template, deleteTemplate } from '@/redux/templateSlice';
import WhatsAppTemplateViewer from './WhatsAppTemplateViewer';

interface TemplateTableProps {
  templates: Template[];
  loading?: boolean;
  onRefresh?: () => void;
  onCopy?: (template: Template) => void;
  onView?: (template: Template) => void;
  onEdit?: (template: Template) => void;
  onDelete?: (template: Template) => void;
  onDownload?: (template: Template) => void;
}

const TemplateTable: React.FC<TemplateTableProps> = ({
  templates,
  loading = false,
  onRefresh,
  onCopy,
  onView,
  onEdit,
  onDelete,
  onDownload,
}) => {
  const dispatch = useDispatch();
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  // Template preview dialog state
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(
    null
  );

  const getStatusColor = (status: string) => {
    switch (status.toUpperCase()) {
      case 'APPROVED':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'PENDING':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'REJECTED':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'DRAFT':
        return 'bg-gray-50 text-gray-700 border-gray-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category.toUpperCase()) {
      case 'MARKETING':
        return 'bg-blue-50 text-blue-700';
      case 'UTILITY':
        return 'bg-purple-50 text-purple-700';
      case 'AUTHENTICATION':
        return 'bg-orange-50 text-orange-700';
      default:
        return 'bg-gray-50 text-gray-700';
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
    return languageMap[language] || language.toUpperCase();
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

  const getTemplateIcon = (template: Template) => {
    const hasImage = template.components?.some(
      (comp) => comp.format === 'IMAGE' || comp.image_url
    );
    const hasButtons = template.components?.some(
      (comp) => comp.buttons && comp.buttons.length > 0
    );

    if (hasImage && hasButtons) return '🖼️💬';
    if (hasImage) return '🖼️';
    if (hasButtons) return '💬';
    return '📝';
  };

  const handleDelete = async (template: Template) => {
    if (
      window.confirm(
        `Are you sure you want to delete "${template.name}"? This action cannot be undone.`
      )
    ) {
      try {
        await dispatch(deleteTemplate(template.id) as any);
      } catch (error) {
        console.error('Failed to delete template:', error);
      }
    }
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
          className="h-auto p-0 font-semibold text-gray-800 text-sm uppercase tracking-wide hover:bg-transparent"
        >
          Template Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const template = row.original;
        return (
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <span className="text-lg">{getTemplateIcon(template)}</span>
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
            </div>
            <div className="flex flex-col">
              <span
                className="text-gray-900 font-medium cursor-pointer hover:text-blue-600 transition-colors duration-200"
                onClick={() => handleViewTemplate(template)}
              >
                {template.name}
              </span>
              <span className="text-xs text-gray-500">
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
          className="h-auto p-0 font-semibold text-gray-800 text-sm uppercase tracking-wide hover:bg-transparent"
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
            )} border-0 font-medium`}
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
          className="h-auto p-0 font-semibold text-gray-800 text-sm uppercase tracking-wide hover:bg-transparent"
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
              <span className="text-xs text-gray-500">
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
          className="h-auto p-0 font-semibold text-gray-800 text-sm uppercase tracking-wide hover:bg-transparent"
        >
          Language
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const template = row.original;
        return (
          <div className="flex flex-col">
            <span className="text-gray-600 font-medium">
              {template.displayLanguage}
            </span>
            <span className="text-xs text-gray-500">{template.language}</span>
          </div>
        );
      },
    }),
    columnHelper.accessor('lastUpdated', {
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="h-auto p-0 font-semibold text-gray-800 text-sm uppercase tracking-wide hover:bg-transparent"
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
            <span className="text-gray-500 text-sm">
              {template.lastUpdated}
            </span>
            <span className="text-xs text-gray-400">
              Created: {createdDate}
            </span>
          </div>
        );
      },
    }),
    columnHelper.display({
      id: 'actions',
      header: () => (
        <div className="text-right font-semibold text-gray-800 text-sm uppercase tracking-wide">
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
              className="h-8 w-8 p-0 hover:bg-gray-100 hover:scale-110 transition-all duration-200"
              title="Copy template"
            >
              <Copy className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleViewTemplate(template)}
              className="h-8 w-8 p-0 hover:bg-gray-100 hover:scale-110 transition-all duration-200"
              title="View template"
            >
              <Eye className="w-4 h-4" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 hover:bg-gray-100 hover:scale-110 transition-all duration-200"
                  title="More options"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem
                  onClick={() => handleViewTemplate(template)}
                  className="cursor-pointer"
                >
                  <Eye className="w-4 h-4 mr-2" />
                  View template
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onEdit?.(template)}
                  className="cursor-pointer"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit template
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onCopy?.(template)}
                  className="cursor-pointer"
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Duplicate template
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onDownload?.(template)}
                  className="cursor-pointer"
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
                  className="cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Test on WhatsApp
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() =>
                    onDelete ? onDelete(template) : handleDelete(template)
                  }
                  className="text-red-600 focus:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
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
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    state: {
      sorting,
      columnFilters,
      globalFilter,
      pagination,
    },
  });

  return (
    <div className="space-y-4">
      {/* Search and Actions Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search templates..."
              value={globalFilter ?? ''}
              onChange={(event) => setGlobalFilter(String(event.target.value))}
              className="pl-10"
            />
          </div>
          {globalFilter && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setGlobalFilter('')}
            >
              Clear
            </Button>
          )}
        </div>

        {onRefresh && (
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={loading}
            className="flex items-center space-x-2"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </Button>
        )}
      </div>

      <Card className="shadow-sm border-0">
        <div className="overflow-x-auto">
          {templates.length === 0 && !loading ? (
            /* Empty State */
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <MessageCircle className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No templates found
              </h3>
              <p className="text-gray-500">
                {globalFilter
                  ? 'No templates match your search criteria.'
                  : 'Create your first WhatsApp template to get started.'}
              </p>
              {globalFilter && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setGlobalFilter('')}
                  className="mt-4"
                >
                  Clear search
                </Button>
              )}
            </div>
          ) : loading && templates.length === 0 ? (
            /* Loading State */
            <div className="text-center py-12">
              <RefreshCw className="w-8 h-8 animate-spin text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Loading templates...
              </h3>
              <p className="text-gray-500">
                Please wait while we fetch your templates.
              </p>
            </div>
          ) : (
            /* TanStack Table */
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id} className="bg-gray-50/50">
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
              <TableBody className="divide-y divide-gray-100">
                {table.getRowModel().rows?.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.id}
                      data-state={row.getIsSelected() && 'selected'}
                      className="hover:bg-gray-50/50 transition-all duration-200"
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
                  <TableRow>
                    <TableCell
                      colSpan={columns.length}
                      className="h-24 text-center"
                    >
                      <div className="flex flex-col items-center space-y-2">
                        <Search className="w-8 h-8 text-gray-300" />
                        <span className="text-gray-500">No results found.</span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setGlobalFilter('')}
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

        {/* Pagination */}
        {templates.length > 0 && (
          <div className="flex items-center justify-between space-x-2 py-4 px-6 border-t border-gray-100">
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-500">
                {table.getFilteredRowModel().rows.length === templates.length
                  ? `${templates.length} template${
                      templates.length === 1 ? '' : 's'
                    } total`
                  : `${table.getFilteredRowModel().rows.length} of ${
                      templates.length
                    } template${templates.length === 1 ? '' : 's'}`}
              </div>
              {table.getState().sorting.length > 0 && (
                <Badge variant="outline" className="text-xs">
                  Sorted by:{' '}
                  {table
                    .getState()
                    .sorting.map(
                      (sort) => `${sort.id} (${sort.desc ? 'desc' : 'asc'})`
                    )
                    .join(', ')}
                </Badge>
              )}
              {loading && (
                <Badge variant="outline" className="text-xs">
                  <RefreshCw className="w-3 h-3 animate-spin mr-1" />
                  Refreshing...
                </Badge>
              )}
            </div>

            <div className="flex items-center space-x-2">
              <p className="text-sm font-medium">Rows per page</p>
              <Select
                value={`${table.getState().pagination.pageSize}`}
                onValueChange={(value) => {
                  table.setPageSize(Number(value));
                }}
              >
                <SelectTrigger className="h-8 w-[70px]">
                  <SelectValue
                    placeholder={table.getState().pagination.pageSize}
                  />
                </SelectTrigger>
                <SelectContent side="top">
                  {[5, 10, 20, 30, 40, 50].map((pageSize) => (
                    <SelectItem key={pageSize} value={`${pageSize}`}>
                      {pageSize}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-6 lg:space-x-8">
              <div className="flex items-center space-x-2">
                <p className="text-sm font-medium">
                  Page {table.getState().pagination.pageIndex + 1} of{' '}
                  {table.getPageCount()}
                </p>
                <span className="text-sm text-gray-500">
                  ({table.getPrePaginationRowModel().rows.length} total rows)
                </span>
              </div>

              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  className="hidden h-8 w-8 p-0 lg:flex"
                  onClick={() => table.setPageIndex(0)}
                  disabled={!table.getCanPreviousPage()}
                >
                  <span className="sr-only">Go to first page</span>
                  <ChevronsLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  className="h-8 w-8 p-0"
                  onClick={() => table.previousPage()}
                  disabled={!table.getCanPreviousPage()}
                >
                  <span className="sr-only">Go to previous page</span>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  className="h-8 w-8 p-0"
                  onClick={() => table.nextPage()}
                  disabled={!table.getCanNextPage()}
                >
                  <span className="sr-only">Go to next page</span>
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  className="hidden h-8 w-8 p-0 lg:flex"
                  onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                  disabled={!table.getCanNextPage()}
                >
                  <span className="sr-only">Go to last page</span>
                  <ChevronsRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* Template Preview Dialog */}
      <Dialog open={previewDialogOpen} onOpenChange={setPreviewDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">
              Template Preview
            </DialogTitle>
            <DialogDescription>
              {selectedTemplate && (
                <>
                  Template:{' '}
                  <span className="font-medium">{selectedTemplate.name}</span> •
                  Category:{' '}
                  <span className="font-medium">
                    {selectedTemplate.category}
                  </span>{' '}
                  • Status:{' '}
                  <span className="font-medium">{selectedTemplate.status}</span>
                </>
              )}
            </DialogDescription>
          </DialogHeader>

          {selectedTemplate && (
            <div className="mt-4">
              <WhatsAppTemplateViewer
                template={selectedTemplate}
                showExpandedView={true}
                className="max-w-none"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TemplateTable;
