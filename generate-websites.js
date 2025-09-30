// generate-websites.js

const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const rimraf = require('rimraf'); 

const CSV_FILE = 'websites.csv';
const BASE_APP_PATH = path.join(__dirname, 'base-react-app');
const BUILD_DIR = path.join(__dirname, 'build');
const HERO_TEMPLATE_FILE = path.join('src', 'components', 'Hero.jsx'); 
const CONTACT_TEMPLATE_FILE = path.join('src', 'components', 'Contact.jsx');
const HERO_TEMPLATE_PATH = path.join(BASE_APP_PATH, HERO_TEMPLATE_FILE);
const CONTACT_TEMPLATE_PATH = path.join(BASE_APP_PATH, CONTACT_TEMPLATE_FILE);


function copyDirRecursive(src, dest) {
    if (!fs.existsSync(dest)) {
        fs.mkdirSync(dest, { recursive: true });
    }
    
    const entries = fs.readdirSync(src, { withFileTypes: true });

    for (const entry of entries) {
        const srcPath = path.join(src, entry.name);
        const destPath = path.join(dest, entry.name);

        if (entry.isDirectory()) {
            if (entry.name === 'node_modules') continue;
            copyDirRecursive(srcPath, destPath);
        } else {
            fs.copyFileSync(srcPath, destPath);
        }
    }
}

function processSpintext(text) {
    const regex = /\[\[\s*([^\]]+?)\s*\]\]/g;
    
    return text.replace(regex, (match, choices) => {
        const options = choices.split('|').map(s => s.trim()).filter(s => s.length > 0);
        if (options.length > 0) {
            const randomIndex = Math.floor(Math.random() * options.length);
            return options[randomIndex];
        }
        return '';
    });
}

async function generateWebsites() {
    console.log('--- CSV-to-Website Generator শুরু হচ্ছে ---');

    console.log(`পুরনো ${BUILD_DIR} ফোল্ডার পরিষ্কার করা হচ্ছে...`);
    try {
        await rimraf(BUILD_DIR);
        fs.mkdirSync(BUILD_DIR);
        
        if (!fs.existsSync(BASE_APP_PATH)) {
            console.error(`ERROR: 'base-react-app' ফোল্ডারটি পাওয়া যায়নি: ${BASE_APP_PATH}`);
            console.error('অনুগ্রহ করে নিশ্চিত করুন যে আপনি base-react-app ফোল্ডারটি তৈরি করেছেন।');
            return;
        }

    } catch (error) {
        console.error('বিল্ড ফোল্ডার পরিষ্কার করতে সমস্যা (যদি ফোল্ডারটি না থাকে তবে এটি স্বাভাবিক):', error.message);
        try {
             fs.mkdirSync(BUILD_DIR, { recursive: true });
        } catch(e) {
             console.error('বিল্ড ফোল্ডার তৈরির সময় মারাত্মক সমস্যা:', e.message);
             return;
        }
    }
    
    const websites = [];
    try {
        await new Promise((resolve, reject) => {
            fs.createReadStream(CSV_FILE)
                .pipe(csv())
                .on('data', (data) => websites.push(data))
                .on('end', () => {
                    console.log(`CSV-তে ${websites.length} টি রেকর্ড পাওয়া গেছে।`);
                    resolve();
                })
                .on('error', (err) => reject(err));
        });
    } catch (error) {
        console.error(`CSV ফাইল (${CSV_FILE}) পড়তে সমস্যা:`, error.message);
        return;
    }


    if (websites.length === 0) {
        console.log('CSV ফাইলে কোনো ডেটা নেই। জেনারেশন বন্ধ করা হলো।');
        return;
    }

    for (const data of websites) {
        const domain = data.domain; 
        if (!domain) continue;

        const DEST_APP_PATH = path.join(BUILD_DIR, domain);
        console.log(`\n=> ওয়েবসাইট জেনারেট হচ্ছে: ${domain}`);

        try {
            console.log(`  - ${BASE_APP_PATH} থেকে ${DEST_APP_PATH}-এ ফাইল কপি করা হচ্ছে...`);
            copyDirRecursive(BASE_APP_PATH, DEST_APP_PATH); // নতুন রিকার্সিভ কপি ফাংশন
            console.log(`  - কপি সফল হয়েছে।`);
        } catch (error) {
            console.error(`  - ফাইল কপি করতে মারাত্মক সমস্যা: ${error.message}`);
            continue;
        }

        try {
            const destHeroPath = path.join(DEST_APP_PATH, HERO_TEMPLATE_FILE);
            const heroContent = fs.readFileSync(destHeroPath, 'utf8'); 
            const processedHero = heroContent.replace(
                /const heading = "(.+?)"/,
                (match, spintext) => {
                    const randomHeading = processSpintext(spintext.trim());
                    return `const heading = "${randomHeading}"`; 
                }
            );
            fs.writeFileSync(destHeroPath, processedHero);
            console.log('  - Hero সেকশন Spintext সফলভাবে প্রতিস্থাপিত হয়েছে।');
        } catch (error) {
            console.error(`  - Hero টেমপ্লেটিং সমস্যা: ${error.message}`);
        }

        try {
            const destContactPath = path.join(DEST_APP_PATH, CONTACT_TEMPLATE_FILE);
            let contactContent = fs.readFileSync(destContactPath, 'utf8');
            
            contactContent = contactContent.replace('{{ phone }}', data.phone || 'N/A');
            contactContent = contactContent.replace('{{ address }}', data.address || 'N/A');

            fs.writeFileSync(destContactPath, contactContent);
            console.log('  - Contact সেকশন ডেটা সফলভাবে প্রতিস্থাপিত হয়েছে।');
        } catch (error) {
            console.error(`  - Contact টেমপ্লেটিং সমস্যা: ${error.message}`);
        }
        
        console.log(`  - এই অ্যাপটি এখন ${DEST_APP_PATH} ফোল্ডারে পাওয়া যাচ্ছে। এটি রান করার আগে এর ভিতরে 'npm install' চালানো আবশ্যক।`);
    }

    console.log('\n--- সমস্ত ওয়েবসাইট সফলভাবে জেনারেট হয়েছে! ---');
    console.log(`আউটপুট ফোল্ডার: ${BUILD_DIR}`);
}

generateWebsites();
