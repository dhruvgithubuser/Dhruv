import pyarrow.dataset as ds, pyarrow.fs as fs, pyarrow.compute as pc, sys, json
from shapely import wkb
import shapely
s3=fs.S3FileSystem(anonymous=True,region='us-west-2')
R='overturemaps-us-west-2/release/2026-12-16.0/'
def q(t,box,cols,extra=None):
    d=ds.dataset(R+t,filesystem=s3,format='parquet')
    f=(pc.field('bbox','xmin')<box[2])&(pc.field('bbox','xmax')>box[0])&(pc.field('bbox','ymin')<box[3])&(pc.field('bbox','ymax')>box[1])
    return d.to_table(filter=f if extra is None else f&extra,columns=cols).to_pylist()
