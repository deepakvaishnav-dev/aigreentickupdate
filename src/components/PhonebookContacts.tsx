import React, { useState } from 'react';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Plus, 
  Users, 
  Phone,
  Calendar,
  CheckCircle,
  Circle,
  Edit3,
  Trash2,
  MoreHorizontal
} from 'lucide-react';

const PhonebookContacts = () => {
  const [phonebookName, setPhonebookName] = useState('');
  const [selectedContacts, setSelectedContacts] = useState(new Set());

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
      added: '10 June 2025'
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
      added: '10 June 2025'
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
      added: '10 June 2025'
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
      added: '10 June 2025'
    }
  ];

  const phonebooks = [
    {
      name: 'Codeyon',
      daysAgo: 18,
      status: 'active'
    }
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
      setSelectedContacts(new Set(contacts.map(c => c.id)));
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50/50">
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
                      <p className="text-sm font-medium text-gray-900 truncate">{phonebook.name}</p>
                      <p className="text-xs text-gray-500">{phonebook.daysAgo} days ago</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1 ml-2">
                    <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                      <CheckCircle className="w-3 h-3 text-white" />
                    </div>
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
                    <button className="inline-flex items-center px-4 py-2 bg-green-50 border border-green-200 rounded-lg text-sm font-medium text-green-700 hover:bg-green-100 transition-colors">
                      <div className="w-4 h-4 bg-green-500 rounded flex items-center justify-center mr-2">
                        <Plus className="w-3 h-3 text-white" />
                      </div>
                      Add Contact
                    </button>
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
                              checked={selectedContacts.size === contacts.length}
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
                                onCheckedChange={() => handleContactSelect(contact.id)}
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

export default PhonebookContacts