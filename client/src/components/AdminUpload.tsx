import { useState } from "react";
import { Upload, X, Plus, FileImage } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";

interface AdminUploadProps {
  onUpload?: (modelData: any) => void;
  onCancel?: () => void;
}

export default function AdminUpload({ onUpload, onCancel }: AdminUploadProps) {
  const [formData, setFormData] = useState({
    title: "",
    creator: "",
    description: "",
    category: "",
    version: "",
    fileSize: "",
    format: "SafeTensors",
    isFeatured: false,
    tags: [] as string[]
  });
  
  const [newTag, setNewTag] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [sampleImages, setSampleImages] = useState<File[]>([]);

  const categories = [
    "Portrait", "Landscape", "Anime", "Architecture", "Abstract", "Fantasy", "Realistic", "Art", "Photography", "Concept"
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const modelData = {
      ...formData,
      files,
      sampleImages,
      id: formData.title.toLowerCase().replace(/\s+/g, '-')
    };
    onUpload?.(modelData);
    console.log('Model upload submitted:', modelData);
  };

  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData({ ...formData, tags: [...formData.tags, newTag.trim()] });
      setNewTag("");
    }
  };

  const removeTag = (tag: string) => {
    setFormData({ ...formData, tags: formData.tags.filter(t => t !== tag) });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'model' | 'samples') => {
    const selectedFiles = Array.from(e.target.files || []);
    if (type === 'model') {
      setFiles(selectedFiles);
    } else {
      setSampleImages(selectedFiles);
    }
    console.log(`${type} files selected:`, selectedFiles.length);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Upload New AI Model
          </CardTitle>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="title">Model Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Fantasy Portrait Master"
                  required
                  data-testid="input-title"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="creator">Creator</Label>
                <Input
                  id="creator"
                  value={formData.creator}
                  onChange={(e) => setFormData({ ...formData, creator: e.target.value })}
                  placeholder="ArtisticAI Studio"
                  required
                  data-testid="input-creator"
                />
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Detailed description of the AI model, its capabilities, and best use cases..."
                rows={4}
                required
                data-testid="textarea-description"
              />
            </div>

            {/* Category and Metadata */}
            <div className="grid md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                  <SelectTrigger data-testid="select-category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat} value={cat.toLowerCase()}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="version">Version</Label>
                <Input
                  id="version"
                  value={formData.version}
                  onChange={(e) => setFormData({ ...formData, version: e.target.value })}
                  placeholder="1.0"
                  required
                  data-testid="input-version"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="fileSize">File Size</Label>
                <Input
                  id="fileSize"
                  value={formData.fileSize}
                  onChange={(e) => setFormData({ ...formData, fileSize: e.target.value })}
                  placeholder="2.1 GB"
                  required
                  data-testid="input-filesize"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="format">Format</Label>
                <Select value={formData.format} onValueChange={(value) => setFormData({ ...formData, format: value })}>
                  <SelectTrigger data-testid="select-format">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SafeTensors">SafeTensors</SelectItem>
                    <SelectItem value="Checkpoint">Checkpoint</SelectItem>
                    <SelectItem value="ONNX">ONNX</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Tags */}
            <div className="space-y-2">
              <Label>Tags</Label>
              <div className="flex gap-2 mb-2">
                <Input
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  placeholder="Add tag..."
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  data-testid="input-new-tag"
                />
                <Button type="button" variant="outline" onClick={addTag} data-testid="button-add-tag">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-1">
                {formData.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="flex items-center gap-1" data-testid={`badge-tag-${tag}`}>
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="hover:text-destructive"
                      data-testid={`button-remove-tag-${tag}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>

            {/* Featured Checkbox */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="featured"
                checked={formData.isFeatured}
                onCheckedChange={(checked) => setFormData({ ...formData, isFeatured: checked as boolean })}
                data-testid="checkbox-featured"
              />
              <Label htmlFor="featured" className="text-sm">Mark as featured model</Label>
            </div>

            {/* File Uploads */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Model Files</Label>
                <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                  <FileImage className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <Input
                    type="file"
                    multiple
                    accept=".safetensors,.ckpt,.pt"
                    onChange={(e) => handleFileChange(e, 'model')}
                    className="hidden"
                    id="model-files"
                    data-testid="input-model-files"
                  />
                  <Label htmlFor="model-files" className="cursor-pointer">
                    <Button type="button" variant="outline" asChild>
                      <span>Choose Model Files</span>
                    </Button>
                  </Label>
                  {files.length > 0 && (
                    <p className="text-sm text-muted-foreground mt-2">
                      {files.length} file(s) selected
                    </p>
                  )}
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Sample Images</Label>
                <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                  <FileImage className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <Input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => handleFileChange(e, 'samples')}
                    className="hidden"
                    id="sample-images"
                    data-testid="input-sample-images"
                  />
                  <Label htmlFor="sample-images" className="cursor-pointer">
                    <Button type="button" variant="outline" asChild>
                      <span>Choose Sample Images</span>
                    </Button>
                  </Label>
                  {sampleImages.length > 0 && (
                    <p className="text-sm text-muted-foreground mt-2">
                      {sampleImages.length} image(s) selected
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-4 pt-4">
              <Button type="submit" className="flex-1" data-testid="button-upload-submit">
                <Upload className="mr-2 h-4 w-4" />
                Upload Model
              </Button>
              <Button type="button" variant="outline" onClick={onCancel} data-testid="button-upload-cancel">
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}