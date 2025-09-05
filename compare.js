const fs = require('fs');
const path = require('path');

// Define folders
const inputFolder = './original_images';
const outputFolder = './small';

// Supported image extensions
const supportedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.tiff', '.webp'];

// Function to get file size in bytes
function getFileSize(filePath) {
    try {
        const stats = fs.statSync(filePath);
        return stats.size;
    } catch (error) {
        console.error(`Error reading file size for ${filePath}:`, error);
        return 0;
    }
}

// Function to get all image files from input folder
function getAllImageFiles() {
    try {
        if (!fs.existsSync(inputFolder)) {
            console.error(`Input folder ${inputFolder} does not exist`);
            return [];
        }

        const files = fs.readdirSync(inputFolder);
        const imageFiles = files.filter(file => {
            return supportedExtensions.some(ext => 
                file.toLowerCase().endsWith(ext)
            );
        });

        return imageFiles;
    } catch (error) {
        console.error('Error reading input folder:', error);
        return [];
    }
}

// Function to compare file sizes
async function compareFileSizes() {
    try {
        // Get all original image files
        const originalFiles = getAllImageFiles();
        
        if (originalFiles.length === 0) {
            console.log('No image files found in input folder');
            return;
        }

        // Check if output folder exists
        if (!fs.existsSync(outputFolder)) {
            console.log('Output folder does not exist');
            return;
        }

        // Create summary table
        console.log('File Size Comparison (Original vs WebP)');
        console.log('=' .repeat(60));
        console.log(`${'File Name'.padEnd(30)} | ${'Original Size (KB)'.padEnd(15)} | ${'WebP Size (KB)'.padEnd(15)} | ${'Compression %'.padEnd(12)}`);
        console.log('-'.repeat(60));

        let totalOriginalSize = 0;
        let totalWebPSize = 0;
        let filesCompared = 0;

        for (const file of originalFiles) {
            const inputPath = path.join(inputFolder, file);
            
            // Get the WebP version name (same filename but .webp extension)
            const webpFileName = path.parse(file).name + '.webp';
            const outputPath = path.join(outputFolder, webpFileName);

            // Check if both files exist
            const originalExists = fs.existsSync(inputPath);
            const webpExists = fs.existsSync(outputPath);

            if (originalExists && webpExists) {
                // Get file sizes
                const originalSize = getFileSize(inputPath);
                const webpSize = getFileSize(outputPath);

                // Calculate compression percentage
                const originalSizeKB = (originalSize / 1024).toFixed(2);
                const webpSizeKB = (webpSize / 1024).toFixed(2);
                const compressionPercentage = ((originalSize - webpSize) / originalSize * 100).toFixed(2);

                // Display results
                console.log(`${file.padEnd(30)} | ${originalSizeKB.padEnd(15)} | ${webpSizeKB.padEnd(15)} | ${compressionPercentage.padEnd(12)}%`);

                totalOriginalSize += originalSize;
                totalWebPSize += webpSize;
                filesCompared++;
            }
        }

        // Show totals if any files were compared
        if (filesCompared > 0) {
            console.log('-'.repeat(60));
            const totalOriginalKB = (totalOriginalSize / 1024).toFixed(2);
            const totalWebPKB = (totalWebPSize / 1024).toFixed(2);
            const totalCompression = ((totalOriginalSize - totalWebPSize) / totalOriginalSize * 100).toFixed(2);

            console.log(`Total Original Size: ${totalOriginalKB} KB`);
            console.log(`Total WebP Size:     ${totalWebPKB} KB`);
            console.log(`Overall Compression: ${totalCompression}%`);
            console.log(`Files Compared:      ${filesCompared}`);
        } else {
            console.log('No files found in both input and output folders for comparison');
        }

    } catch (error) {
        console.error('Error in size comparison:', error);
    }
}

// Run the comparison
compareFileSizes();
