const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

// Process all images in original_images folder
const inputFolder = './original_images';
// put all final images in the ouput folder
const outputFolder = './small';

// Create the output folder if it doesn't exist
if (!fs.existsSync(outputFolder)) {
    fs.mkdirSync(outputFolder, { recursive: true });
}

// Supported image extensions
const supportedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.tiff', '.webp'];

// Main function to process all images
async function processAllImages() {
    try {
        // Check if input folder exists
        if (!fs.existsSync(inputFolder)) {
            console.error(`Input folder ${inputFolder} does not exist`);
            return;
        }

        // Read all files from input folder
        const files = fs.readdirSync(inputFolder);
        
        // Filter for image files only
        const imageFiles = files.filter(file => {
            return supportedExtensions.some(ext => 
                file.toLowerCase().endsWith(ext)
            );
        });

        console.log(`Found ${imageFiles.length} image files to process`);

        // Process each image
        let processedCount = 0;
        
        for (const file of imageFiles) {
            const inputPath = path.join(inputFolder, file);
            const outputFileName = path.parse(file).name + '.webp';
            const outputPath = path.join(outputFolder, outputFileName);
            
            // Check if it's a file (not directory)
            const stats = fs.statSync(inputPath);
            if (stats.isFile()) {
                try {
                    // Resize to max 960px in either dimension, maintaining aspect ratio
                    await sharp(inputPath)
                        .resize(960, 960, {
                            fit: 'inside',
                            position: 'center'
                        })
                        .toFormat('webp', { quality: 80 }) // Save as WebP with lossy compression
                        .toFile(outputPath);

                    const webpSize = fs.statSync(outputPath).size;
                    const originalSize = stats.size;

                    // If the original file is smaller than WebP, move original to small folder
                    if (originalSize < webpSize) {
                        const destPath = path.join(outputFolder, file);
                        fs.copyFileSync(inputPath, destPath); // or use fs.renameSync() if desired
                    }

                    console.log(`Processed: ${file}`);
                    processedCount++;
                } catch (error) {
                    console.error(`Error processing ${file}:`, error);
                }
            }
        }
        console.log(`\nProcessing complete! ${processedCount}/${imageFiles.length} files processed successfully`);

    } catch (error) {
        console.error('Error in main process:', error);
    }
}

// Run the processing
processAllImages();
