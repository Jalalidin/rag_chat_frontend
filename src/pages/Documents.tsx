import { useQuery } from '@tanstack/react-query';
import { useDropzone } from 'react-dropzone';
import { toast } from 'react-hot-toast';
import { FileText, Trash, UploadCloud, Search, Grid, List, Download } from 'lucide-react';
import { documents } from '../lib/api';
import { formatDate } from '../lib/utils';
import DocumentStatus from '../components/DocumentStatus';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import { ContextMenu, ProgressBar } from '../components/ui';
import { useState } from 'react';

export default function Documents() {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  const { data: documentList, refetch } = useQuery({
    queryKey: ['documents'],
    queryFn: documents.list,
  });

  const { getRootProps, getInputProps } = useDropzone({
    onDrop: async (files) => {
      try {
        await Promise.all(files.map((file) => documents.upload(file)));
        toast.success('Documents uploaded successfully');
        refetch();
      } catch (error) {
        toast.error('Failed to upload documents');
      }
    },
  });

  const handleDelete = async (id: number) => {
    try {
      await documents.delete(id);
      toast.success('Document deleted');
      refetch();
    } catch (error) {
      toast.error('Failed to delete document');
    }
  };

  const filteredDocuments = documentList?.filter(doc =>
    doc.filename.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getContextMenuItems = (doc: any) => [
    {
      id: 'download',
      label: 'Download',
      icon: <Download className="w-4 h-4" />,
      action: () => console.log('Download:', doc.filename),
    },
    {
      id: 'separator1',
      label: '',
      separator: true,
      action: () => {},
    },
    {
      id: 'delete',
      label: 'Delete',
      icon: <Trash className="w-4 h-4" />,
      action: () => handleDelete(doc.id),
    },
  ];

  return (
    <div className="flex-1 flex flex-col h-full bg-gradient-to-br from-gray-50 to-white">
      {/* Header */}
      <div className="border-b border-gray-200 bg-white/80 backdrop-blur-sm">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Documents</h1>
              <p className="text-gray-600 mt-1">Manage your uploaded files and documents</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 mt-4">
            <div className="flex-1 max-w-md relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search documents..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('grid')}
              >
                <Grid className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('list')}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-6 overflow-auto">
        {/* Upload Area */}
        <div
          {...getRootProps()}
          className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center mb-8 cursor-pointer hover:border-primary-500 hover:bg-primary-50/50 transition-all duration-200"
        >
          <input {...getInputProps()} />
          <UploadCloud className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <p className="text-lg font-medium text-gray-900 mb-2">
            Drag & drop files here, or click to browse
          </p>
          <p className="text-gray-600">
            Supports PDF, DOC, DOCX, TXT, MD files
          </p>
        </div>

        {/* Documents Display */}
        {filteredDocuments.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500">
            <FileText className="w-16 h-16 mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">No documents found</h3>
            <p className="text-center max-w-md">
              {searchQuery ? 'Try adjusting your search terms' : 'Upload your first document to get started'}
            </p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredDocuments.map((doc) => (
              <ContextMenu key={doc.id} items={getContextMenuItems(doc)}>
                <div className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow cursor-pointer">
                  <div className="flex items-start justify-between mb-3">
                    <FileText className="w-8 h-8 text-blue-500" />
                    <DocumentStatus status={doc.status} errorMessage={doc.error_message} />
                  </div>
                  
                  <h3 className="font-medium text-gray-900 mb-2 truncate" title={doc.filename}>
                    {doc.filename}
                  </h3>
                  
                  <div className="text-sm text-gray-500 space-y-1">
                    <p>{formatDate(doc.created_at)}</p>
                  </div>
                </div>
              </ContextMenu>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="grid grid-cols-12 gap-4 p-4 bg-gray-50 border-b border-gray-200 font-medium text-gray-700">
              <div className="col-span-5">Name</div>
              <div className="col-span-3">Status</div>
              <div className="col-span-3">Uploaded</div>
              <div className="col-span-1">Actions</div>
            </div>
            
            {filteredDocuments.map((doc) => (
              <ContextMenu key={doc.id} items={getContextMenuItems(doc)}>
                <div className="grid grid-cols-12 gap-4 p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer">
                  <div className="col-span-5 flex items-center gap-3">
                    <FileText className="w-5 h-5 text-blue-500" />
                    <span className="font-medium text-gray-900 truncate">{doc.filename}</span>
                  </div>
                  <div className="col-span-3">
                    <DocumentStatus status={doc.status} errorMessage={doc.error_message} />
                  </div>
                  <div className="col-span-3 text-gray-600">{formatDate(doc.created_at)}</div>
                  <div className="col-span-1">
                    <Button
                      onClick={() => handleDelete(doc.id)}
                      variant="ghost"
                      size="sm"
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </ContextMenu>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}