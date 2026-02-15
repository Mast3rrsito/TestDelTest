document.getElementById("generateBtn").addEventListener("click", async () => {

    const fileInput = document.getElementById("midiFile");
    if (!fileInput.files.length) {
        alert("Selecciona un MIDI");
        return;
    }

    const transpose = parseInt(document.getElementById("transpose").value) || 0;
    const arrayBuffer = await fileInput.files[0].arrayBuffer();
    const midi = new Midi(arrayBuffer);

    const blocks = [];
    let maxX = 0;

    midi.tracks.forEach(track => {
        track.notes.forEach(note => {

            const timeTick = Math.round(note.time / 0.05);
            const pitch = ((note.midi + transpose - 48) % 25 + 25) % 25;

            blocks.push({
                x: timeTick,
                y: 0,
                z: pitch
            });

            if (timeTick > maxX) maxX = timeTick;
        });
    });

    const width = maxX + 1;
    const height = 1;
    const length = 25;

    const palette = [
        {
            Name: "minecraft:note_block",
            Properties: {
                instrument: "harp",
                note: "0"
            }
        }
    ];

    const blockStates = new Array(width * height * length).fill(0);

    blocks.forEach(b => {
        const index = b.x + width * (b.z + length * b.y);
        blockStates[index] = 0;
    });

    const schematic = {
        type: "compound",
        name: "",
        value: {
            Version: { type: "int", value: 5 },
            Metadata: {
                type: "compound",
                value: {
                    Name: { type: "string", value: "MIDI Song" },
                    Author: { type: "string", value: "Web Generator" }
                }
            },
            Regions: {
                type: "compound",
                value: {
                    "Region": {
                        type: "compound",
                        value: {
                            Position: {
                                type: "compound",
                                value: {
                                    x: { type: "int", value: 0 },
                                    y: { type: "int", value: 0 },
                                    z: { type: "int", value: 0 }
                                }
                            },
                            Size: {
                                type: "compound",
                                value: {
                                    x: { type: "int", value: width },
                                    y: { type: "int", value: height },
                                    z: { type: "int", value: length }
                                }
                            },
                            BlockStatePalette: {
                                type: "list",
                                value: {
                                    type: "compound",
                                    value: palette.map(p => ({
                                        type: "compound",
                                        value: {
                                            Name: { type: "string", value: p.Name },
                                            Properties: {
                                                type: "compound",
                                                value: {
                                                    instrument: { type: "string", value: p.Properties.instrument },
                                                    note: { type: "string", value: p.Properties.note }
                                                }
                                            }
                                        }
                                    }))
                                }
                            },
                            BlockStates: {
                                type: "longArray",
                                value: blockStates
                            }
                        }
                    }
                }
            }
        }
    };

    const nbtData = nbt.writeUncompressed(schematic);
    const compressed = pako.gzip(nbtData);

    const blob = new Blob([compressed], { type: "application/octet-stream" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "song.litematic";
    a.click();
});
