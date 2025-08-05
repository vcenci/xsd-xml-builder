class N {
    constructor () {
        this.children = [];
        this.options = {
            schemas: [],
            show: true
        };
        this.value = "";
        this.name = "";
        this.description = "";
    }

    addNode(child) {
        if (child instanceof Node) {
            this.children.push(child);
        } else {
            console.error("Node type error");
        }
    }
}

var files = [];
var rootFile = "nfe_v4.00.xsd";
var rootNode = "NFe";
var intermediateTree = null;

$(document).ready(function() {
    $('#fileInput').on('change', handleFileSelect);
});

function buildIntermediateTree() {
    const rootFileContent = files.find(f => f.name === rootFile)?.contents;
    console.log(processNode(rootFileContent));

}

function processNode(node) {
    tree = new N();

    if (node.localName === 'include') {
        tree.options.schemas.push(node.getAttribute('schemaLocation'));
    }

    for (let i = 0; i < node.childNodes.length; i++) {
        const child = node.childNodes[i];
        if (child.nodeType == Node.COMMENT_NODE) {
            continue;
        }
        if (child.nodeType == Node.TEXT_NODE) {
            continue;
        }
        if (child.nodeType == Node.ELEMENT_NODE) {
            tree.children.push(processNode(child));
        }
    }

    return tree;
}

function handleFileSelect(event) {
    const selectedFiles = Array.from(event.target.files);
    const xsdFiles = selectedFiles.filter(file =>
        file.name.toLowerCase().endsWith('.xsd') ||
        file.name.toLowerCase().endsWith('.xml')
    );

    if (xsdFiles.length === 0) {
        console.log('Please select XSD or XML files only.');
        return;
    }

    const readAndParseFile = (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = function (e) {
                try {
                    const parser = new DOMParser();
                    const xmlDoc =
parser.parseFromString(e.target.result, "application/xml");
                    resolve({
                        name: file.name,
                        contents: xmlDoc
                    });
                } catch (err) {
                    reject(`Failed to parse ${file.name}: ${err}`);
                }
            };

            reader.onerror = () => reject(`Error reading file ${file.name}`);
            reader.readAsText(file);
        });
    };

    Promise.all(xsdFiles.map(readAndParseFile))
        .then(parsedFiles => {
            parsedFiles.forEach(f => files.push(f));
            buildIntermediateTree();
        })
        .catch(error => {
            console.error(error);
        });
}
