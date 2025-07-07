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
} from 'lucide-react';

const PhonebookContacts = () => {
  const [phonebookName, setPhonebookName] = useState('');
  const [selectedContacts, setSelectedContacts] = useState(new Set());
  const [showAddContactModal, setShowAddContactModal] = useState(false);
  const [activeTab, setActiveTab] = useState('paste');
  const [selectedFile, setSelectedFile] = useState(null);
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

  const phonebooks = [
    {
      name: 'Codeyon',
      daysAgo: 18,
      status: 'active',
    },
  ];

  const handleContactSelect = (contactId) => {
    const newSelected = new Set(selectedContacts);
    if (newSelected.has(contactId)) {
      newSelected.delete(contactId);
    } else {
      newSelected.add(contactId);
    }
    setSelectedContacts(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedContacts.size === contacts.length) {
      setSelectedContacts(new Set());
    } else {
      setSelectedContacts(new Set(contacts.map((c) => c.id)));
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

  return (
    <div className="flex min-h-screen bg-gray-50/50">
      {/* Hidden file input */}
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
                        <button className="w-4 h-4 text-green-500 hover:text-green-600 transition-colors">
                          <Plus className="w-3 h-3" />
                        </button>
                      </DialogTrigger>
                    </Dialog>
                    <button className="w-4 h-4 text-red-400 hover:text-red-600 transition-colors">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Contact Modal */}
      <Dialog open={showAddContactModal} onOpenChange={setShowAddContactModal}>
        <DialogContent className="max-w-lg mx-auto bg-white border-0 shadow-2xl rounded-2xl p-0 overflow-hidden">
          {/* Header */}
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

          {/* Content */}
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
                {/* Main Fields */}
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

                {/* Additional Fields */}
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

                {/* Save Button */}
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
                  {/* Download Sample */}
                  <div className="text-center">
                    <button
                      onClick={downloadSampleCSV}
                      className="inline-flex items-center text-green-500 hover:text-green-600 text-sm font-medium hover:bg-green-50 px-4 py-2 rounded-lg transition-colors"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download sample CSV
                    </button>
                  </div>

                  {/* Upload Area */}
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

                  {/* Import Button */}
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
                  <Button className="bg-green-500 hover:bg-green-600 text-white shadow-sm px-6">
                    <Plus className="w-4 h-4 mr-2" />
                    Add
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Contacts Section */}
            <Card className="shadow-sm border-0 bg-white">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center text-lg font-semibold text-gray-900">
                  <div className="w-5 h-5 bg-green-500 rounded flex items-center justify-center mr-3">
                    <Users className="w-3 h-3 text-white" />
                  </div>
                  Contacts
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

                {/* Professional Table */}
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
          </div>
        </div>
      </div>
    </div>
  );
};

export default PhonebookContacts;
