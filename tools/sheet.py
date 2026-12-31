import sys
from PIL import Image
out,cols,files=sys.argv[1],int(sys.argv[2]),sys.argv[3:]; ims=[Image.open(f).convert('RGB') for f in files]; w,h=ims[0].size; rows=(len(ims)+cols-1)//cols; o=Image.new('RGB',(w*cols,h*rows)); [o.paste(im,((i%cols)*w,(i//cols)*h)) for i,im in enumerate(ims)]; o.save(out); print(o.size)
