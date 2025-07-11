import React, { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Plus,
  Users,
  Phone,
  Calendar,
  CheckCircle,
  Circle,
  Edit3,
  Trash2,
  MoreHorizontal,
  Upload,
  Download,
  X,
  UserPlus,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const PhonebookContacts = () => {
  const [phonebookName, setPhonebookName] = useState('');
  const [selectedContacts, setSelectedContacts] = useState(new Set());
  const [selectedGlobalContacts, setSelectedGlobalContacts] = useState(
    new Set()
  );
  const [showAddContactModal, setShowAddContactModal] = useState(false);
  const [showGlobalAddContactModal, setShowGlobalAddContactModal] =
    useState(false);
  const [activeTab, setActiveTab] = useState('paste');
  const [selectedFile, setSelectedFile] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('Last Updated');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const fileInputRef = useRef(null);

  // Form data for manual contact entry
  const [contactForm, setContactForm] = useState({
    name: '',
    mobile: '',
    var1: '',
    var2: '',
    var3: '',
    var4: '',
    var5: '',
  });

  // Form data for global contact entry
  const [globalContactForm, setGlobalContactForm] = useState({
    name: '',
    mobile: '',
    attributes: [],
  });

  // Dummy data matching your screenshot
  const contacts = [
    {
      id: 1,
      name: 'codeyon',
      phonebook: 'Codeyon',
      mobile: '918430088300',
      var1: '',
      var2: '',
      var3: '',
      var4: '',
      added: '10 June 2025',
    },
    {
      id: 2,
      name: 'codeyon',
      phonebook: 'Codeyon',
      mobile: '918430088300',
      var1: '',
      var2: '',
      var3: '',
      var4: '',
      added: '10 June 2025',
    },
    {
      id: 3,
      name: 'codeyon',
      phonebook: 'Codeyon',
      mobile: '918430088300',
      var1: '',
      var2: '',
      var3: '',
      var4: '',
      added: '10 June 2025',
    },
    {
      id: 4,
      name: 'Codeyon Number',
      phonebook: 'Codeyon',
      mobile: '918430088300',
      var1: '',
      var2: '',
      var3: '',
      var4: '',
      added: '10 June 2025',
    },
  ];

  // Global contacts (from all sources including WhatsApp, etc.)
  const globalContacts = [
    {
      id: 1,
      name: 'KRUSHNA 👑 ♨️',
      phone: '+918432482806',
      source: 'WhatsApp',
      attributes: {},
      hasWhatsApp: true,
    },
    {
      id: 2,
      name: 'Piyush Agrawal',
      phone: '+918357950987',
      source: 'WhatsApp',
      attributes: {},
      hasWhatsApp: true,
    },
    {
      id: 3,
      name: 'Rajat Goyal',
      phone: '+919772165018',
      source: 'Wati',
      attributes: { type: 'test' },
      hasWhatsApp: true,
    },
    {
      id: 4,
      name: 'sonu',
      phone: '+918379081309',
      source: 'WhatsApp',
      attributes: {},
      hasWhatsApp: true,
    },
    {
      id: 5,
      name: 'Shri Balaji Message',
      phone: '+919784690987',
      source: 'WhatsApp',
      attributes: {},
      hasWhatsApp: true,
    },
    {
      id: 6,
      name: 'John Doe',
      phone: '+911234567890',
      source: 'Manual',
      attributes: { category: 'business', priority: 'high' },
      hasWhatsApp: false,
    },
    {
      id: 7,
      name: 'Jane Smith',
      phone: '+919876543210',
      source: 'WhatsApp',
      attributes: { department: 'sales' },
      hasWhatsApp: true,
    },
    {
      id: 8,
      name: 'Mike Johnson',
      phone: '+918765432109',
      source: 'Wati',
      attributes: {},
      hasWhatsApp: false,
    },
  ];

  const phonebooks = [
    {
      name: 'Codeyon',
      daysAgo: 18,
      status: 'active',
    },
  ];

  // Filter global contacts based on search
  const filteredGlobalContacts = globalContacts.filter(
    (contact) =>
      contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.phone.includes(searchTerm)
  );

  // Sort contacts based on sortBy value
  const sortedContacts = [...filteredGlobalContacts].sort((a, b) => {
    switch (sortBy) {
      case 'Name':
        return a.name.localeCompare(b.name);
      case 'Phone Number':
        return a.phone.localeCompare(b.phone);
      case 'Last Updated':
      default:
        return b.id - a.id; // Assuming higher ID means more recent
    }
  });

  // Pagination for global contacts
  const totalPages = Math.ceil(sortedContacts.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedContacts = sortedContacts.slice(
    startIndex,
    startIndex + rowsPerPage
  );

  const handleContactSelect = (contactId) => {
    const newSelected = new Set(selectedContacts);
    if (newSelected.has(contactId)) {
      newSelected.delete(contactId);
    } else {
      newSelected.add(contactId);
    }
    setSelectedContacts(newSelected);
  };

  const handleGlobalContactSelect = (contactId) => {
    const newSelected = new Set(selectedGlobalContacts);
    if (newSelected.has(contactId)) {
      newSelected.delete(contactId);
    } else {
      newSelected.add(contactId);
    }
    setSelectedGlobalContacts(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedContacts.size === contacts.length) {
      setSelectedContacts(new Set());
    } else {
      setSelectedContacts(new Set(contacts.map((c) => c.id)));
    }
  };

  const handleSelectAllGlobal = () => {
    if (
      selectedGlobalContacts.size === paginatedContacts.length &&
      paginatedContacts.length > 0
    ) {
      setSelectedGlobalContacts(new Set());
    } else {
      setSelectedGlobalContacts(new Set(paginatedContacts.map((c) => c.id)));
    }
  };

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'text/csv') {
      setSelectedFile(file);
    }
  };

  const handleContactFormChange = (field, value) => {
    setContactForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleGlobalContactFormChange = (field, value) => {
    setGlobalContactForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const addCustomAttribute = () => {
    setGlobalContactForm((prev) => ({
      ...prev,
      attributes: [...prev.attributes, { key: '', value: '' }],
    }));
  };

  const updateCustomAttribute = (index, field, value) => {
    setGlobalContactForm((prev) => ({
      ...prev,
      attributes: prev.attributes.map((attr, i) =>
        i === index ? { ...attr, [field]: value } : attr
      ),
    }));
  };

  const removeCustomAttribute = (index) => {
    setGlobalContactForm((prev) => ({
      ...prev,
      attributes: prev.attributes.filter((_, i) => i !== index),
    }));
  };

  const handleSaveContact = () => {
    console.log('Saving contact:', contactForm);
    // Reset form and close modal
    setContactForm({
      name: '',
      mobile: '',
      var1: '',
      var2: '',
      var3: '',
      var4: '',
      var5: '',
    });
    setShowAddContactModal(false);
  };

  const handleSaveGlobalContact = () => {
    console.log('Saving global contact:', globalContactForm);
    // Reset form and close modal
    setGlobalContactForm({
      name: '',
      mobile: '',
      attributes: [],
    });
    setShowGlobalAddContactModal(false);
  };

  const handleImportCSV = () => {
    if (selectedFile) {
      console.log('Importing CSV:', selectedFile);
      setSelectedFile(null);
      setShowAddContactModal(false);
    }
  };

  const downloadSampleCSV = () => {
    const csvContent =
      'name,mobile,var1,var2,var3,var4,var5\nJohn Doe,1234567890,value1,value2,value3,value4,value5';
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sample_contacts.csv';
    link.click();
    window.URL.revokeObjectURL(url);
  };

  const handleExportContacts = () => {
    const csvContent = [
      'name,phone,source,attributes',
      ...filteredGlobalContacts.map(
        (contact) =>
          `${contact.name},${contact.phone},${contact.source},"${Object.entries(
            contact.attributes
          )
            .map(([k, v]) => `${k}:${v}`)
            .join(';')}"`
      ),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'contacts_export.csv';
    link.click();
    window.URL.revokeObjectURL(url);
  };

  const handleDeleteSelected = () => {
    if (selectedGlobalContacts.size > 0) {
      console.log('Deleting contacts:', Array.from(selectedGlobalContacts));
      setSelectedGlobalContacts(new Set());
    }
  };

  const handleAddPhonebook = () => {
    if (phonebookName.trim()) {
      console.log('Adding phonebook:', phonebookName);
      setPhonebookName('');
    }
  };

  // Reset to first page when search changes
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, sortBy]);

  return (
    <div className="flex min-h-screen bg-gray-50/50">
   
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Sidebar */}
      <div className="w-72 bg-white border-r border-gray-200 shadow-sm">
        <div className="p-6">
          <div className="text-center mb-8">
            <div className="relative mx-auto w-24 h-24 mb-4">
              <div className="w-full h-full bg-gradient-to-br from-green-100 to-green-200 rounded-full flex items-center justify-center shadow-inner">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm">
                  <Users className="w-8 h-8 text-green-600" />
                </div>
              </div>
              <div className="absolute -top-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                <Plus className="w-3 h-3 text-white" />
              </div>
            </div>
            <h2 className="text-lg font-semibold text-gray-900 mb-1">
              Your phonebooks
            </h2>
          </div>

          <div className="space-y-2">
            {phonebooks.map((phonebook, index) => (
              <div key={index} className="group relative">
                <div className="flex items-center p-3 bg-green-50 border border-green-100 rounded-lg hover:bg-green-100 transition-colors cursor-pointer">
                  <div className="flex items-center flex-1 min-w-0">
                    <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center shadow-sm">
                      <Phone className="w-4 h-4 text-white" />
                    </div>
                    <div className="ml-3 flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {phonebook.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {phonebook.daysAgo} days ago
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1 ml-2">
                    <Dialog
                      open={showAddContactModal}
                      onOpenChange={setShowAddContactModal}
                    >
                      <DialogTrigger asChild>
                        <button className="w-6 h-6 text-green-500 hover:text-green-600 transition-colors flex items-center justify-center">
                          <Plus className="w-3 h-3" />
                        </button>
                      </DialogTrigger>
                    </Dialog>
                    <button className="w-6 h-6 text-red-400 hover:text-red-600 transition-colors flex items-center justify-center">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Phonebook Add Contact Modal */}
      <Dialog open={showAddContactModal} onOpenChange={setShowAddContactModal}>
        <DialogContent className="max-w-lg mx-auto bg-white border-0 shadow-2xl rounded-2xl p-0 overflow-hidden">
          <div className="flex items-center justify-between p-6 border-b border-gray-100">
            <div className="flex items-center space-x-3">
              <div className="w-6 h-6 bg-green-500 rounded-lg flex items-center justify-center">
                <UserPlus className="w-4 h-4 text-white" />
              </div>
              <DialogTitle className="text-xl font-semibold text-gray-900">
                Add Contacts{' '}
                <span className="text-green-500 font-medium">(Codeyon)</span>
              </DialogTitle>
            </div>
            <button
              onClick={() => setShowAddContactModal(false)}
              className="w-8 h-8 bg-red-50 hover:bg-red-100 rounded-full flex items-center justify-center transition-colors group"
            >
              <X className="w-4 h-4 text-red-500 group-hover:text-red-600" />
            </button>
          </div>

          <div className="p-6">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-2 h-12 p-1 bg-gray-50 rounded-xl">
                <TabsTrigger
                  value="paste"
                  className="rounded-lg font-medium data-[state=active]:bg-green-500 data-[state=active]:text-white data-[state=active]:shadow-sm transition-all"
                >
                  Upload by pasting
                </TabsTrigger>
                <TabsTrigger
                  value="csv"
                  className="rounded-lg font-medium data-[state=active]:bg-green-500 data-[state=active]:text-white data-[state=active]:shadow-sm transition-all"
                >
                  Upload by CSV
                </TabsTrigger>
              </TabsList>

              <TabsContent value="paste" className="mt-8 space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">
                      Contact name
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <UserPlus className="w-4 h-4 text-gray-400" />
                      </div>
                      <Input
                        value={contactForm.name}
                        onChange={(e) =>
                          handleContactFormChange('name', e.target.value)
                        }
                        className="pl-10 h-11 border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 rounded-lg"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">
                      Mobile with country code
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Phone className="w-4 h-4 text-gray-400" />
                      </div>
                      <Input
                        value={contactForm.mobile}
                        onChange={(e) =>
                          handleContactFormChange('mobile', e.target.value)
                        }
                        className="pl-10 h-11 border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 rounded-lg"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-5 h-5 bg-blue-500 rounded-lg flex items-center justify-center">
                      <Plus className="w-3 h-3 text-white" />
                    </div>
                    <span className="text-sm font-semibold text-gray-800">
                      Additional Fields
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {['var1', 'var2', 'var3', 'var4'].map((field) => (
                      <div key={field}>
                        <label className="text-xs font-medium text-gray-500 mb-1 block uppercase tracking-wide">
                          {field}
                        </label>
                        <Input
                          value={contactForm[field]}
                          onChange={(e) =>
                            handleContactFormChange(field, e.target.value)
                          }
                          className="h-10 border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 rounded-lg"
                        />
                      </div>
                    ))}
                  </div>

                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1 block uppercase tracking-wide">
                      var5
                    </label>
                    <Input
                      value={contactForm.var5}
                      onChange={(e) =>
                        handleContactFormChange('var5', e.target.value)
                      }
                      className="h-10 border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 rounded-lg"
                    />
                  </div>
                </div>

                <div className="flex justify-center pt-4">
                  <Button
                    onClick={handleSaveContact}
                    className="bg-green-500 hover:bg-green-600 text-white px-8 py-3 rounded-xl font-medium shadow-lg hover:shadow-xl transition-all"
                  >
                    <CheckCircle className="w-5 h-5 mr-2" />
                    Save contact
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="csv" className="mt-8">
                <div className="space-y-6">
                  <div className="text-center">
                    <button
                      onClick={downloadSampleCSV}
                      className="inline-flex items-center text-green-500 hover:text-green-600 text-sm font-medium hover:bg-green-50 px-4 py-2 rounded-lg transition-colors"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download sample CSV
                    </button>
                  </div>

                  <div
                    className="border-2 border-dashed border-gray-200 rounded-xl p-12 text-center hover:border-green-300 transition-colors cursor-pointer"
                    onClick={handleFileSelect}
                  >
                    <div className="flex flex-col items-center space-y-4">
                      <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center">
                        <Upload className="w-8 h-8 text-green-500" />
                      </div>
                      <div>
                        <p className="text-gray-700 font-medium mb-1">
                          {selectedFile ? selectedFile.name : 'Select CSV file'}
                        </p>
                        {selectedFile ? (
                          <p className="text-sm text-green-600">
                            File selected successfully
                          </p>
                        ) : (
                          <p className="text-sm text-gray-500">
                            Click to browse or drag and drop
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-center pt-2">
                    <Button
                      onClick={handleImportCSV}
                      disabled={!selectedFile}
                      className="bg-green-500 hover:bg-green-600 text-white px-8 py-3 rounded-xl font-medium shadow-lg hover:shadow-xl transition-all disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed disabled:shadow-none"
                    >
                      <Upload className="w-5 h-5 mr-2" />
                      Import CSV
                    </Button>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </DialogContent>
      </Dialog>

      {/* Global Add Contact Modal */}
      <Dialog
        open={showGlobalAddContactModal}
        onOpenChange={setShowGlobalAddContactModal}
      >
        <DialogContent className="max-w-md mx-auto bg-white border-0 shadow-2xl rounded-xl p-0 overflow-hidden">
          <div className="flex items-center justify-between p-6 border-b border-gray-100">
            <DialogTitle className="text-lg font-semibold text-gray-900">
              Add Contact
            </DialogTitle>
            <button
              onClick={() => setShowGlobalAddContactModal(false)}
              className="w-6 h-6 text-gray-400 hover:text-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Name
              </label>
              <Input
                placeholder="Name"
                value={globalContactForm.name}
                onChange={(e) =>
                  handleGlobalContactFormChange('name', e.target.value)
                }
                className="border-gray-300 focus:border-green-500 focus:ring-green-500"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Phone Number
              </label>
              <div className="flex">
                <div className="flex items-center border border-r-0 border-gray-300 rounded-l-md px-3 bg-gray-50">
                  <div className="w-4 h-4 rounded-full bg-orange-500 mr-1"></div>
                  <span className="text-sm">🌐</span>
                </div>
                <Input
                  placeholder="(---)98765432102"
                  value={globalContactForm.mobile}
                  onChange={(e) =>
                    handleGlobalContactFormChange('mobile', e.target.value)
                  }
                  className="rounded-l-none border-gray-300 focus:border-green-500 focus:ring-green-500"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-700">
                  Custom Attribute(Optional)
                </label>
              </div>

              {globalContactForm.attributes.map((attr, index) => (
                <div key={index} className="flex gap-2 mb-2">
                  <Input
                    placeholder="Key"
                    value={attr.key}
                    onChange={(e) =>
                      updateCustomAttribute(index, 'key', e.target.value)
                    }
                    className="border-gray-300"
                  />
                  <Input
                    placeholder="Value"
                    value={attr.value}
                    onChange={(e) =>
                      updateCustomAttribute(index, 'value', e.target.value)
                    }
                    className="border-gray-300"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => removeCustomAttribute(index)}
                    className="text-red-500 hover:text-red-600"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}

              <Button
                variant="outline"
                size="sm"
                onClick={addCustomAttribute}
                className="text-green-500 hover:text-green-600 border-green-300"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Attribute
              </Button>
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <Button
                variant="outline"
                onClick={() => setShowGlobalAddContactModal(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSaveGlobalContact}
                className="bg-green-500 hover:bg-green-600 text-white"
              >
                Save
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <div className="h-full overflow-y-auto">
          <div className="p-6 space-y-6">
            {/* Add Phonebook Section */}
            <Card className="shadow-sm border-0 bg-white">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center text-lg font-semibold text-gray-900">
                  <div className="w-5 h-5 bg-green-500 rounded flex items-center justify-center mr-3">
                    <CheckCircle className="w-3 h-3 text-white" />
                  </div>
                  Add phonebook
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex items-end space-x-4">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Enter phonebook name
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <div className="w-4 h-4 bg-green-500 rounded flex items-center justify-center">
                          <Phone className="w-2.5 h-2.5 text-white" />
                        </div>
                      </div>
                      <Input
                        placeholder="Enter phonebook name"
                        value={phonebookName}
                        onChange={(e) => setPhonebookName(e.target.value)}
                        className="pl-10 border-gray-300 focus:border-green-500 focus:ring-green-500"
                      />
                    </div>
                  </div>
                  <Button
                    onClick={handleAddPhonebook}
                    className="bg-green-500 hover:bg-green-600 text-white shadow-sm px-6"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Phonebook Contacts Section */}
            <Card className="shadow-sm border-0 bg-white">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center text-lg font-semibold text-gray-900">
                  <div className="w-5 h-5 bg-green-500 rounded flex items-center justify-center mr-3">
                    <Users className="w-3 h-3 text-white" />
                  </div>
                  Phonebook Contacts
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <Dialog
                      open={showAddContactModal}
                      onOpenChange={setShowAddContactModal}
                    >
                      <DialogTrigger asChild>
                        <button className="inline-flex items-center px-4 py-2 bg-green-50 border border-green-200 rounded-lg text-sm font-medium text-green-700 hover:bg-green-100 transition-colors">
                          <div className="w-4 h-4 bg-green-500 rounded flex items-center justify-center mr-2">
                            <Plus className="w-3 h-3 text-white" />
                          </div>
                          Add Contact
                        </button>
                      </DialogTrigger>
                    </Dialog>
                    <button
                      className="inline-flex items-center px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors"
                      onClick={handleSelectAll}
                    >
                      <div className="w-4 h-4 bg-green-500 rounded flex items-center justify-center mr-2">
                        <CheckCircle className="w-3 h-3 text-white" />
                      </div>
                      Select All
                    </button>
                  </div>
                </div>

                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-12">
                            <Checkbox
                              checked={
                                selectedContacts.size === contacts.length
                              }
                              onCheckedChange={handleSelectAll}
                            />
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Name
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Phonebook
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Mobile
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            var1
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            var2
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            var3
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            var4
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Added
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Edit
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {contacts.map((contact, index) => (
                          <tr
                            key={contact.id}
                            className="hover:bg-gray-50 transition-colors"
                          >
                            <td className="px-4 py-3 whitespace-nowrap">
                              <Checkbox
                                checked={selectedContacts.has(contact.id)}
                                onCheckedChange={() =>
                                  handleContactSelect(contact.id)
                                }
                              />
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                              {contact.name}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <Badge className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
                                {contact.phonebook}
                              </Badge>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                              {contact.mobile}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                              {contact.var1 || '-'}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                              {contact.var2 || '-'}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                              {contact.var3 || '-'}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                              {contact.var4 || '-'}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                              <div className="flex items-center">
                                <Calendar className="w-3 h-3 mr-1.5 text-gray-400" />
                                {contact.added}
                              </div>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0 text-gray-400 hover:text-gray-600 hover:bg-gray-100"
                              >
                                <Edit3 className="w-4 h-4" />
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Global Contacts Section */}
            <Card className="shadow-sm border-0 bg-white">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center text-lg font-semibold text-gray-900">
                    <div className="w-5 h-5 bg-blue-500 rounded flex items-center justify-center mr-3">
                      <Users className="w-3 h-3 text-white" />
                    </div>
                    Contacts
                    <span className="ml-2 text-sm text-gray-500">
                      ({filteredGlobalContacts.length} in total)
                    </span>
                  </CardTitle>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-blue-600 border-blue-300"
                    >
                      <div className="w-4 h-4 text-blue-600 mr-2">📺</div>
                      Watch Tutorial
                    </Button>
                    <Dialog
                      open={showGlobalAddContactModal}
                      onOpenChange={setShowGlobalAddContactModal}
                    >
                      <DialogTrigger asChild>
                        <Button className="bg-green-500 hover:bg-green-600 text-white">
                          <Plus className="w-4 h-4 mr-2" />
                          Add Contact
                        </Button>
                      </DialogTrigger>
                    </Dialog>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  Contact list stores the list of numbers that you've interacted
                  with. You can even manually export or import contacts.
                </p>
              </CardHeader>
              <CardContent className="pt-0">
                {/* Controls */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700 mr-2">
                        Sorted by:
                      </label>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="border border-gray-300 rounded-lg px-3 py-1 text-sm"
                      >
                        <option>Last Updated</option>
                        <option>Name</option>
                        <option>Phone Number</option>
                      </select>
                    </div>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="w-4 h-4 text-gray-400" />
                      </div>
                      <Input
                        placeholder="Search..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 w-64"
                      />
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="bg-green-500 text-white border-green-500 hover:bg-green-600"
                    >
                      <Filter className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleExportContacts}
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Export
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleFileSelect}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Import
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-500 border-red-300"
                      onClick={handleDeleteSelected}
                      disabled={selectedGlobalContacts.size === 0}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Global Contacts Table */}
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="min-w-full">
                      <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <th className="px-6 py-4 text-left">
                            <Checkbox
                              checked={
                                selectedGlobalContacts.size ===
                                  paginatedContacts.length &&
                                paginatedContacts.length > 0
                              }
                              onCheckedChange={handleSelectAllGlobal}
                            />
                          </th>
                          <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">
                            Basic info
                          </th>
                          <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">
                            Phone number
                          </th>
                          <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">
                            Source
                          </th>
                          <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">
                            Contact Attributes
                          </th>
                          <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">
                            Edit/Delete
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-100">
                        {paginatedContacts.map((contact) => (
                          <tr key={contact.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4">
                              <Checkbox
                                checked={selectedGlobalContacts.has(contact.id)}
                                onCheckedChange={() =>
                                  handleGlobalContactSelect(contact.id)
                                }
                              />
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center space-x-3">
                                <div className="text-sm font-medium text-blue-600">
                                  {contact.name}
                                </div>
                                {contact.hasWhatsApp && (
                                  <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                                    <span className="text-white text-xs">
                                      💬
                                    </span>
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center space-x-2">
                                <div className="w-4 h-3 rounded bg-orange-500"></div>
                                <span className="text-sm text-gray-900">
                                  {contact.phone}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <Badge
                                variant="secondary"
                                className="bg-gray-100 text-gray-700"
                              >
                                {contact.source}
                              </Badge>
                            </td>
                            <td className="px-6 py-4">
                              {Object.keys(contact.attributes).length > 0 ? (
                                Object.entries(contact.attributes).map(
                                  ([key, value]) => (
                                    <Badge
                                      key={key}
                                      variant="outline"
                                      className="mr-1 text-xs"
                                    >
                                      {key}: {value}
                                    </Badge>
                                  )
                                )
                              ) : (
                                <span className="text-gray-400">-</span>
                              )}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center space-x-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-gray-400 hover:text-gray-600"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-gray-400 hover:text-red-600"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between mt-6">
                  <div className="flex items-center space-x-4">
                    <span className="text-sm text-gray-700">
                      Rows per page:
                    </span>
                    <select
                      value={rowsPerPage}
                      onChange={(e) => {
                        setRowsPerPage(Number(e.target.value));
                        setCurrentPage(1);
                      }}
                      className="border border-gray-300 rounded px-2 py-1 text-sm"
                    >
                      <option value={5}>5</option>
                      <option value={10}>10</option>
                      <option value={20}>20</option>
                    </select>
                  </div>

                  <div className="flex items-center space-x-4">
                    <span className="text-sm text-gray-700">
                      {startIndex + 1}-
                      {Math.min(
                        startIndex + rowsPerPage,
                        filteredGlobalContacts.length
                      )}{' '}
                      of {filteredGlobalContacts.length}
                    </span>
                    <div className="flex items-center space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setCurrentPage((prev) => Math.max(1, prev - 1))
                        }
                        disabled={currentPage === 1}
                        className="text-gray-500"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        Previous
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setCurrentPage((prev) =>
                            Math.min(totalPages, prev + 1)
                          )
                        }
                        disabled={currentPage === totalPages}
                        className="text-gray-500"
                      >
                        Next
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PhonebookContacts;
