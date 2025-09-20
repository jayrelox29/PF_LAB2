// MediaController Template for PF_LAB2
// This shows the structure you'll likely need to implement

class MediaController {
  constructor() {
    this.supportedFormats = ['mp3', 'mp4', 'wav', 'avi', 'mov', 'mkv'];
    this.rickRollUrl = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'; // Rick Roll fallback
  }

  // Handle local media file upload
  async uploadMedia(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      const file = req.file;
      const fileExtension = file.originalname.split('.').pop().toLowerCase();

      if (!this.supportedFormats.includes(fileExtension)) {
        return res.status(400).json({ 
          error: 'Unsupported file format',
          supportedFormats: this.supportedFormats
        });
      }

      // Save file information to database
      const mediaFile = {
        id: this.generateId(),
        filename: file.filename,
        originalName: file.originalname,
        path: file.path,
        type: this.getMediaType(fileExtension),
        size: file.size,
        uploadedAt: new Date()
      };

      // Store in database (implementation depends on your DB)
      await this.saveToDatabase(mediaFile);

      res.json({
        success: true,
        message: 'File uploaded successfully',
        file: mediaFile
      });

    } catch (error) {
      console.error('Upload error:', error);
      res.status(500).json({ error: 'Upload failed' });
    }
  }

  // Handle media playback requests
  async playMedia(req, res) {
    try {
      const { id } = req.params;
      
      // Try to find local media file
      const mediaFile = await this.getMediaById(id);
      
      if (mediaFile && this.fileExists(mediaFile.path)) {
        // Serve local file
        res.json({
          type: 'local',
          url: `/media/files/${mediaFile.filename}`,
          metadata: mediaFile
        });
      } else {
        // Fallback to Rick Roll
        res.json({
          type: 'fallback',
          url: this.rickRollUrl,
          message: 'Local file not found, playing fallback content'
        });
      }

    } catch (error) {
      console.error('Playback error:', error);
      // Always fallback to Rick Roll on error
      res.json({
        type: 'fallback',
        url: this.rickRollUrl,
        message: 'Error occurred, playing fallback content'
      });
    }
  }

  // Get list of uploaded media
  async getMediaList(req, res) {
    try {
      const mediaFiles = await this.getAllMedia();
      res.json({ files: mediaFiles });
    } catch (error) {
      console.error('Get media list error:', error);
      res.status(500).json({ error: 'Failed to retrieve media list' });
    }
  }

  // YouTube compatibility method (maintain backward compatibility)
  async playYouTube(req, res) {
    try {
      const { videoId } = req.params;
      
      // Validate YouTube video ID
      if (!this.isValidYouTubeId(videoId)) {
        throw new Error('Invalid YouTube video ID');
      }

      res.json({
        type: 'youtube',
        url: `https://www.youtube.com/watch?v=${videoId}`,
        embedUrl: `https://www.youtube.com/embed/${videoId}`
      });

    } catch (error) {
      console.error('YouTube playback error:', error);
      // Fallback to Rick Roll for YouTube errors too
      res.json({
        type: 'fallback',
        url: this.rickRollUrl,
        message: 'YouTube video not available, playing fallback content'
      });
    }
  }

  // Helper methods
  getMediaType(extension) {
    const audioFormats = ['mp3', 'wav'];
    const videoFormats = ['mp4', 'avi', 'mov', 'mkv'];
    
    if (audioFormats.includes(extension)) return 'audio';
    if (videoFormats.includes(extension)) return 'video';
    return 'unknown';
  }

  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  fileExists(path) {
    const fs = require('fs');
    try {
      return fs.existsSync(path);
    } catch {
      return false;
    }
  }

  isValidYouTubeId(id) {
    const regex = /^[a-zA-Z0-9_-]{11}$/;
    return regex.test(id);
  }

  // Database methods (implement based on your database choice)
  async saveToDatabase(mediaFile) {
    // Implementation depends on your database (MongoDB, MySQL, etc.)
    // Example for MongoDB:
    // return await MediaModel.create(mediaFile);
    console.log('Save to database:', mediaFile);
  }

  async getMediaById(id) {
    // Implementation depends on your database
    // Example for MongoDB:
    // return await MediaModel.findById(id);
    console.log('Get media by ID:', id);
    return null; // Placeholder
  }

  async getAllMedia() {
    // Implementation depends on your database
    // Example for MongoDB:
    // return await MediaModel.find().sort({ uploadedAt: -1 });
    console.log('Get all media');
    return []; // Placeholder
  }
}

module.exports = MediaController;