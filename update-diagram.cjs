const fs = require('fs');

let serverContent = fs.readFileSync('server.ts', 'utf8');

const replacement = `          {
            name: "generate_diagram",
            description: "Generate a diagram using nodes and edges to explain a concept visually.",
            parameters: {
              type: Type.OBJECT,
              properties: {
                subject: {
                  type: Type.STRING,
                  description: "The subject of the diagram (SCIENCE, GEOGRAPHY, MATHEMATICS, HISTORY, LIFE_SCIENCE, GENERAL)."
                },
                nodes: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      label: { type: Type.STRING }
                    },
                    required: ["id", "label"]
                  }
                },
                edges: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      from: { type: Type.STRING },
                      to: { type: Type.STRING },
                      label: { type: Type.STRING }
                    },
                    required: ["from", "to"]
                  }
                }
              },
              required: ["subject", "nodes", "edges"]
            }
          }`;

serverContent = serverContent.replace(/\{\s*name: "generate_diagram"[\s\S]*?required: \["nodes", "edges"\]\s*\}\s*\}/g, replacement);

fs.writeFileSync('server.ts', serverContent);
console.log("Updated server.ts tools");
